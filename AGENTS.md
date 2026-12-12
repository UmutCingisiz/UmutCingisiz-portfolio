<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Ajan devri ve çalışma kuralları

1. **Önce devir dosyasını oku:** Her yeni oturumun ve görevin başında, herhangi bir dosyayı düzenlemeden önce mutlaka [docs/HANDOFF.md](docs/HANDOFF.md) dosyasını baştan sona oku.
2. **Git durumunu doğrula:** Kök dizinde `git status --short --branch` ve `git log -n 5 --oneline` çalıştırarak [docs/HANDOFF.md](docs/HANDOFF.md) içindeki dal, commit ve açık işler bilgisini güncel depo durumuyla karşılaştır.
3. **Mevcut değişiklikleri koru:** Çalışma ağacında önceden bekleyen değişiklikler varsa sahibini/amacını anlamadan sıfırlama, silme veya üzerine yazma; belirsizlikte kullanıcıya sor.
4. **Sürüm ve kilit uyumu:** Bu depo Node **24** (`.nvmrc`) ve npm 11 ile çalışır. Bağımlılık değiştirirken `npm ci --dry-run` ve `npm audit --omit=dev` kontrollerini doğrula.
5. **Devrederken güncelle:** İşin bittiğinde yapılan değişiklikleri, koşulan test/build sonuçlarını ve kalan açık işleri [docs/HANDOFF.md](docs/HANDOFF.md) içine işle; gizli anahtarları (`.env.local` değerleri, token’lar) asla belgeye veya sohbete yazma.

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
