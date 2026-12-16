# Orientierungspraktikum FM2 2027

[Einstieg über GitHub Pages](https://patrickfischerksa.github.io/orientierungspraktikum-fm2-2027/) · [Zur Webanwendung](https://orientierungspraktikum-fm2-2027.patrick-fischer.workers.dev)

GitHub Pages veröffentlicht nur den Ordner `docs` aus `main`. Die Startseite leitet ohne Eingabe von Zugangsdaten zur Cloudflare-Adresse weiter. Dort laufen die Anmeldung und die D1-Zugriffe. Bei einem Wechsel der Worker-Adresse beide Links in `docs/index.html` anpassen.

Die Formulare entsprechen den Anhängen auf den Seiten 4 bis 7 der Weisungen der Kantonsschule Ausserschwyz vom 7. Februar 2023.

## Einsatz

1. Schüler*innen wählen «Neues Dossier» und geben ihr Rollenpasswort und ihren Namen ein. Pro Dossier gibt es einen Unterrichtsbogen und einen Wochenbogen. Beide Codes sicher aufbewahren. Nur den Lehrpersonencode an die Praktikumslehrperson weitergeben.
2. Für spätere Sitzungen «Dossier öffnen» wählen und das Rollenpasswort mit dem persönlichen Code kombinieren. Die Praktikumslehrperson nutzt ihr eigenes Passwort und den Lehrpersonencode. Sie ergänzt das Feedback im ersten Reiter und die Wochenbeobachtung im zweiten.
3. Änderungen ausdrücklich speichern. Beide Seiten können sofort alle gespeicherten Einträge im gemeinsamen Dossier lesen. Bei parallelen Änderungen verhindert die Versionsprüfung ein Überschreiben. In diesem Fall eigene neue Texte kopieren, erneut anmelden und nachtragen.
4. Die begutachtende Lehrperson kann mit ihrem Rollenpasswort alle Dossiers durchsuchen, lesen und drucken. «Drucken / PDF» erfasst beide Bögen. Bestätigungen sind Namensfelder. Für handschriftliche Unterschriften den Ausdruck verwenden.
5. An gemeinsam genutzten Geräten abmelden. Eine Sitzung läuft nach acht Stunden ab. Keine Kindernamen erfassen. Es gibt keine automatische Löschung der Dossiers. Die Schule legt Aufbewahrung und Löschung fest.

## Entwicklung und GitHub

Node.js 24 und npm verwenden. Das Projekt benötigt einen Cloudflare Worker mit statischen Assets und D1. GitHub dient der Quellcodeverwaltung. Für GitHub das ZIP entpacken und den Inhalt ins Repository übernehmen. Keine Passwortdateien hochladen.

- Mit `npm ci` installieren. Lokal eine Datei `.dev.vars` mit je einer Zeile für `STUDENT=...`, `TEACHER=...` und `REVIEW=...` erstellen. Drei verschiedene Testpasswörter verwenden.
- `npm run db:local` und danach `npm run dev -- --port 49728` starten. In einem zweiten Terminal prüft `node --env-file=.dev.vars test.mjs` die Berechtigungen und legt ein lokales Testdossier an.
- Für die bestehende Installation sind Datenbank und Secrets bereits eingerichtet. Nach `npx wrangler login` bei neuen Migrationen `npm run db:remote` und für Codeänderungen `npm run deploy` verwenden. Passwörter lassen sich mit `npx wrangler secret put STUDENT` und entsprechend für TEACHER und REVIEW ändern.
- Für ein anderes Konto zuerst Worker-Namen ändern, mit `npx wrangler d1 create NAME` eine D1 anlegen und in wrangler.jsonc database_name und database_id ersetzen. Die Bindung DB beibehalten. Anschliessend `npm run db:remote` und `npx wrangler deploy --secrets-file .dev.vars` mit den vorgesehenen Produktionspasswörtern ausführen.
- Cloudflare Workers Builds veröffentlicht jeden Push auf `main` automatisch mit `npx wrangler deploy`. Vorschauen für andere Branches sind deaktiviert. Neue D1-Migrationen vor dem Push separat anwenden.

## Datenhaltung

Die Installation nutzt die bestehende D1 fma-feedback-2026 mit op27_dossiers, op27_sessions und eigener Migrationstabelle op27_migrations. Die Anwendung greift nur auf diese Tabellen zu. Andere Worker mit derselben D1-Bindung können technisch auf die gesamte Datenbank zugreifen. Dossiercodes stehen im Klartext in D1 und sind vertraulich. Die Rollenpasswörter liegen als Worker-Secrets vor. Bei einem Passwortwechsel bleiben bereits erstellte Sitzungen bis zum Ablauf oder Abmelden aktiv.
