#!/bin/bash
# يشغّل الموقع الجديد (Next.js) والخادم الحقيقي معًا، فيظهر زر المساعد الذكي تلقائيًا
ROOT="$(cd "$(dirname "$0")" && pwd)"
cd "$ROOT/frontend-next" || exit 1
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
[ -s "$HOME/.nvm/nvm.sh" ] && . "$HOME/.nvm/nvm.sh"
if ! command -v npm >/dev/null 2>&1; then
  echo "❌ Node.js غير مثبت. ثبّته من https://nodejs.org (نسخة LTS) ثم أعد تشغيل الملف."
  read -p "اضغط Enter للإغلاق"; exit 1
fi
echo "Node: $(node -v)"
[ -f .env.local ] || cp .env.example .env.local 2>/dev/null
if [ ! -d node_modules ]; then echo "تثبيت الحزم (أول مرة فقط، قد يأخذ دقيقة)..."; npm install || { echo "❌ فشل npm install"; read -p "Enter"; exit 1; }; fi

# الخادم الحقيقي (للمساعد الذكي): يشتغل بالخلفية إذا ما كان شغّال
BACK_PID=""
if curl -s -o /dev/null http://127.0.0.1:8000/api/ai/status; then
  echo "الخادم شغّال من قبل."
elif [ -f "$ROOT/backend/.venv/bin/activate" ]; then
  echo "تشغيل الخادم للمساعد الذكي..."
  ( cd "$ROOT/backend" && source .venv/bin/activate && exec python -m uvicorn main:app --host 127.0.0.1 --port 8000 ) > "$ROOT/backend/server.log" 2>&1 &
  BACK_PID=$!
else
  echo "⚠️ بيئة الخادم .venv غير موجودة، فالمساعد الذكي سيختفي. الموقع يشتغل عادي."
fi
trap '[ -n "$BACK_PID" ] && kill $BACK_PID 2>/dev/null' EXIT

( for i in $(seq 1 90); do curl -s -o /dev/null http://localhost:3000 && { open http://localhost:3000; break; }; sleep 1; done ) &
npm run dev
echo "توقف السيرفر."; read -p "Enter"
