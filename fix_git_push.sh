#!/bin/bash

# Script để sửa lỗi push GitHub do node_modules quá lớn
# Chạy script này trong Git Bash

echo "================================================"
echo "Đang xóa node_modules khỏi git tracking..."
echo "================================================"

# Xóa node_modules khỏi git tracking (không xóa file thật)
git rm -r --cached frontend/node_modules 2>/dev/null || echo "Không tìm thấy frontend/node_modules trong git"

# Tìm và xóa tất cả node_modules khỏi git tracking
find . -name "node_modules" -type d -exec git rm -r --cached {} \; 2>/dev/null

echo ""
echo "Đang thêm .gitignore vào staging..."
git add .gitignore

echo ""
echo "Đang tạo commit..."
git commit -m "Remove node_modules and update .gitignore"

echo ""
echo "================================================"
echo "Hoàn thành! Bây giờ thử push lại:"
echo "  git push -u origin main"
echo ""
echo "NẾU VẪN CÒN LỖI: Các file lớn có thể đã nằm trong"
echo "các commit trước đó. Khi đó chạy:"
echo ""
echo "  git filter-branch --force --index-filter \\"
echo "    \"git rm --cached --ignore-unmatch -r frontend/node_modules\" \\"
echo "    --prune-empty --tag-name-filter cat -- --all"
echo ""
echo "Sau đó:"
echo "  git push -u origin main --force"
echo "================================================"

