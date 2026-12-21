#!/bin/bash
# Atualizador do Agendador. A cada 90 s olha o GitHub; se houver alteração nova em mudancas/, aplica.
# Instalar (uma vez, como root):
#   curl -fsSL https://raw.githubusercontent.com/eduardogiora1-blip/agendador-whatsapp/main/atualizador.sh | bash -s instalar
REPO=eduardogiora1-blip/agendador-whatsapp
APP=/opt/agendador/app
EST=/opt/agendador/atualizador
REG=$EST/registro.txt
mkdir -p "$EST"; touch "$EST/aplicadas"
log(){ echo "$(date '+%d/%m %H:%M:%S') $*" >> "$REG"; tail -n 300 "$REG" > "$REG.t" && mv "$REG.t" "$REG"; }

if [ "$1" = "instalar" ]; then
  curl -fsSL "https://raw.githubusercontent.com/$REPO/main/atualizador.sh" -o "$EST/atualizador.sh" || { echo "ERRO: não baixei o atualizador"; exit 1; }
  chmod +x "$EST/atualizador.sh"
  printf '[Unit]\nDescription=Atualizador do Agendador\n[Service]\nType=oneshot\nExecStart=/bin/bash %s/atualizador.sh\n' "$EST" > /etc/systemd/system/agendador-atualizador.service
  printf '[Unit]\nDescription=Procura alteracoes do Agendador\n[Timer]\nOnBootSec=60\nOnUnitActiveSec=90\nAccuracySec=5\n[Install]\nWantedBy=timers.target\n' > /etc/systemd/system/agendador-atualizador.timer
  systemctl daemon-reload
  systemctl enable --now agendador-atualizador.timer >/dev/null 2>&1
  log "atualizador instalado"
  bash "$EST/atualizador.sh"
  echo; tail -n 6 "$REG"; echo; echo "== ATUALIZADOR LIGADO =="
  exit 0
fi

V=$(curl -fsS -m 20 "https://api.github.com/repos/$REPO/commits/main" | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{try{console.log(JSON.parse(s).sha)}catch{}})')
[ -n "$V" ] || exit 0
[ "$V" = "$(cat "$EST/versao" 2>/dev/null)" ] && exit 0

# o próprio atualizador também se atualiza
curl -fsS -m 20 "https://raw.githubusercontent.com/$REPO/$V/atualizador.sh" -o "$EST/novo.sh" && bash -n "$EST/novo.sh" && mv "$EST/novo.sh" "$EST/atualizador.sh"

LISTA=$(curl -fsS -m 20 "https://api.github.com/repos/$REPO/contents/mudancas?ref=$V" | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{try{JSON.parse(s).filter(f=>f.name.endsWith(".js")).map(f=>f.name).sort().forEach(n=>console.log(n))}catch{}})')
B=$EST/backup; MUDOU_SERVER=""
for N in $LISTA; do
  grep -qxF "$N" "$EST/aplicadas" && continue
  T=$(mktemp)
  curl -fsS -m 30 "https://raw.githubusercontent.com/$REPO/$V/mudancas/$N" -o "$T" || { log "não baixei $N"; rm -f "$T"; break; }
  rm -rf "$B"; mkdir -p "$B"; cp -a "$APP/server.js" "$APP/public" "$B/"
  if SAIDA=$(cd "$APP" && timeout 120 node "$T" 2>&1) && node --check "$APP/server.js" 2>/dev/null; then
    echo "$N" >> "$EST/aplicadas"
    cmp -s "$B/server.js" "$APP/server.js" || MUDOU_SERVER=1
    log "aplicada $N ${SAIDA:+— $(echo "$SAIDA" | tail -n 3 | tr '\n' ' ')}"
  else
    cp -a "$B/server.js" "$APP/server.js"; rm -rf "$APP/public"; cp -a "$B/public" "$APP/public"
    log "FALHOU $N (desfeita): $(echo "$SAIDA" | tail -n 4 | tr '\n' ' ')"
    rm -f "$T"; break
  fi
  rm -f "$T"
done
echo "$V" > "$EST/versao"

if [ -n "$MUDOU_SERVER" ]; then
  cp -a "$APP/server.js" "$EST/server-novo.js"
  systemctl restart agendador; sleep 20
  if ! systemctl is-active --quiet agendador; then
    cp -a "$B/server.js" "$APP/server.js"; systemctl restart agendador
    log "programa não subiu depois da alteração — voltei o server.js anterior"
  else
    log "programa reiniciado com a alteração"
  fi
fi
