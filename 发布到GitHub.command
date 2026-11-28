#!/bin/bash
set -euo pipefail
export PATH="$PATH:/opt/homebrew/bin:/usr/local/bin"
export GH_HOST=github.com
cd -- "$(dirname -- "$0")"

fail() { printf '\n%s\n' "$*" >&2; exit 1; }
command -v git >/dev/null || fail '请先在终端运行 xcode-select --install 安装 Git。'
command -v gh >/dev/null || fail '请先安装 GitHub CLI（https://cli.github.com），再双击发布。'
[[ -f docs/index.html && -f docs/selection.json && -f docs/styles/index.json ]] || fail '请先完整解压项目，并保留 docs 文件夹。'

# Read account identity from GitHub. Browser login keeps passwords out of the script.
if ! account=$(gh api user --jq '[.login, .id] | @tsv' 2>/dev/null); then
  curl --silent --show-error --connect-timeout 8 --max-time 15 --output /dev/null https://api.github.com/ || fail '连接 GitHub API 失败。请检查网络，恢复后重新打开发布脚本。'
  gh auth login --hostname github.com --git-protocol https --web
  account=$(gh api user --jq '[.login, .id] | @tsv')
fi
IFS=$'\t' read -r owner user_id <<< "$account"
[[ -n "$owner" && -n "$user_id" ]] || fail '未读到当前 GitHub 账号。'
slug='avery-motion-atlas'
repo="$owner/$slug"

if [[ ! -e .git ]]; then git init -b main; fi
[[ "$(git symbolic-ref --quiet --short HEAD)" == main ]] || fail '当前分支不是 main。请回到项目的 main 分支再发布。'
valid_remote() {
  case "$1" in
    "https://github.com/$repo"|"https://github.com/$repo.git"|"git@github.com:$repo"|"git@github.com:$repo.git"|"ssh://git@github.com/$repo"|"ssh://git@github.com/$repo.git") return 0 ;;
    *) return 1 ;;
  esac
}

origin_set=false
if git remote | grep -Fxq origin; then
  origin_set=true
  while IFS= read -r remote; do
    valid_remote "$remote" || fail "此目录的 origin 与 $repo 不一致。请打开正确的克隆目录。"
  done < <(git remote get-url --all origin; git remote get-url --push --all origin)
  visibility=$(gh api "repos/$repo" --jq .visibility)
  [[ "$visibility" == public ]] || fail '这个仓库已有非公开可见性设置。请在 GitHub 的 Pages 设置中选择适合的发布方式。'
fi

publish_files=(docs research tools README.md .github/ISSUE_TEMPLATE/style-suggestion.yml 发布到GitHub.command)
git add -A -- "${publish_files[@]}"
if ! git diff --cached --quiet -- "${publish_files[@]}"; then
  author_name=$(git config --get user.name || printf '%s' "$owner")
  author_email=$(git config --get user.email || printf '%s+%s@users.noreply.github.com' "$user_id" "$owner")
  git -c "user.name=$author_name" -c "user.email=$author_email" commit --only -m "Publish motion archive" -- "${publish_files[@]}"
fi

if [[ "$origin_set" == false ]]; then
  # GitHub atomically rejects an existing name. Never adopt it by name alone.
  if ! gh repo create "$repo" --public --source=. --remote=origin --description 'Avery的视频风格库'; then
    fail "创建 $repo 失败。如同名仓库已存在，请在该仓库的本地克隆中发布，或从项目 Settings 核对归属。"
  fi
fi
git -c http.version=HTTP/1.1 -c http.postBuffer=16777216 -c credential.helper= -c 'credential.helper=!gh auth git-credential' push -u origin HEAD:refs/heads/main

endpoint="repos/$repo/pages"
repo_page="https://github.com/$repo"
printf '\n仓库 %s\n' "$repo_page"
state_or_error=$(gh api "$endpoint" --jq '[.build_type, .source.branch, .source.path] | @tsv' 2>&1) && pages_exist=true || pages_exist=false
source_fields=(-f build_type=legacy -f 'source[branch]=main' -f 'source[path]=/docs')
if [[ "$pages_exist" == true ]]; then
  if [[ "$state_or_error" != $'legacy\tmain\t/docs' ]]; then
    gh api --method PUT "$endpoint" "${source_fields[@]}" --silent
  fi
elif [[ "$state_or_error" == *"HTTP 404"* ]]; then
  gh api --method POST "$endpoint" "${source_fields[@]}" --silent
else
  fail "$state_or_error"
fi
url=$(gh api "$endpoint" --jq .html_url)
printf 'Pages 地址 %s\n' "$url"
printf '正在等待 GitHub 构建本次提交……\n'
commit=$(git rev-parse HEAD)
for attempt in {1..18}; do
  build=$(gh api "$endpoint/builds/latest" --jq '[.commit, .status] | @tsv' 2>/dev/null || true)
  case "$build" in
    "$commit"$'\tbuilt') printf '已上线 %s\n' "$url"; exit 0 ;;
    "$commit"$'\terrored') fail "GitHub 构建失败，查看 $repo_page/actions" ;;
  esac
  sleep 5
done
printf '发布源已配置。本次提交的上线结果请在 %s/actions 查看。\n' "$repo_page"
