# Architektura systemu - Baza Porad Synapsis

Niniejszy dokument opisuje architekturę techniczną, przepływ danych, podział warstw oraz standardy bezpieczeństwa zaimplementowane w systemie **Baza Porad**.

---

## 🏗️ 1. Diagram architektury

```mermaid
graph TD
    subgraph "Klient (Przeglądarka / React 19)"
        UI[React 19 SPA + Tailwind CSS 4]
        Router[React Router v7 / URL Deep Linking]
        EB[ErrorBoundary / Odporność na błędy]
        Ctx[AppContext / State & Auth JWT]
    end

    subgraph "Serwer Aplikacji (Node.js & Express 5)"
        API[Express REST API / Middleware JWT]
        AuthMW[authenticateJWT, requireAdmin & rateLimit]
        UploadMW[Multer / Attachment Streamer]
        DBM[DatabaseManager & Adapter Pattern]
    end

    subgraph "Warstwa Danych & Storage"
        SQLite[(Baza SQLite: data/synapsis.sqlite)]
        Postgres[(Baza PostgreSQL: pg.Pool)]
        DiskStore[(Wolumen Plików: data/uploads/attachments)]
    end

    UI --> Router
    Router --> EB
    EB --> Ctx
    Ctx -->|REST API + Bearer JWT| API
    API --> AuthMW
    API --> UploadMW
    AuthMW --> DBM
    UploadMW --> DiskStore
    DBM -->|SQLite Adapter| SQLite
    DBM -->|PostgreSQL Adapter| Postgres
```

---

## 💻 2. Frontend (warstwa prezentacji)

* **Framework i biblioteki**: React 19, TypeScript, React Router v7, Tailwind CSS 4, Lucide React.
* **Zarządzanie stanem i wydajność**:
  * Globalny stan zarządzany przez dedykowany `AppProvider` zoptymalizowany pod kątem renderowania za pomocą `useMemo` na poziomie wartości kontekstu.
  * Zastosowanie `useDeferredValue` do natychmiastowej responsywności wyszukiwarki kontaktów przy dużych zbiorach danych.
* **Granica błędów (`ErrorBoundary`)**:
  * Zabezpieczenie tras i modułów aplikacji przed awariami renderowania. W przypadku nieoczekiwanego błędu użytkownik otrzymuje czytelny interfejs naprawczy z opcją ponownej próby lub powrotu do strony głównej.
* **Code-Splitting i Lazy Loading**:
  * Wszystkie główne podstrony (`/records`, `/stats`, `/admin/*`, `/callers/:id`) oraz moduły arkuszy (`read-excel-file`, `write-excel-file`) są ładowane asynchronicznie (`React.lazy` + `<Suspense>`), co gwarantuje szybki start aplikacji.

---

## ⚙️ 3. Backend (warstwa logiki biznesowej)

* **Środowisko**: Node.js 22 LTS, Express 5, TypeScript (`tsx`).
* **Wzorzec adaptera bazy danych (`DatabaseAdapter`)**:
  * Abstrakcyjna warstwa izolująca logikę biznesową od konkretnego silnika relacyjnego.
  * **`SqliteAdapter`**: Szybka baza plikowa oparta na `better-sqlite3` z trybem WAL (*Write-Ahead Logging*).
  * **`PostgresAdapter`**: Produkcyjny silnik oparty na puli połączeń `pg.Pool` z obsługą typów `jsonb` i transakcji.
  * **Dynamiczne przełączanie w locie**: Administrator może zmieniać silnik bazy danych bezpośrednio z poziomu panelu `/admin`.
* **Walidacja i schemat**:
  * Drizzle ORM + Zod schemas: ścisła walidacja każdego przychodzącego payloadu i schematu relacyjnego.

---

## 📁 4. Magazyn załączników (architektura dyskowa)

* **Zasada działania**:
  * Pliki załączników (orzeczenia PDF, wypisy medyczne, zdjęcia, zestawienia Excel) **nie są przechowywane w bazie danych**, co zapobiega puchnięciu bazy i degradacji wydajności.
  * Pliki trafiają bezpośrednio na dysk / montowany wolumen kontenera (`data/uploads/attachments/` lub ścieżka ze zmiennej `ATTACHMENTS_DIR`).
* **Punkty końcowe API**:
  * `POST /api/attachments/upload`: Odbiór pliku przez strumień `multer`, zapis ze zrandomizowanym identyfikatorem kolizyjnym, zwrot metadanych i adresu URL.
  * `POST /api/attachments/:id/ticket`: Generowanie jednorazowego kryptograficznego biletu pobierania (*Download Nonce*) ważnego przez 60 sekund.
  * `GET /api/attachments/:id`: Bezpieczne serwowanie pliku z weryfikacją jednorazowego biletu (`?ticket=<nonce>`) lub nagłówka `Authorization: Bearer`.
  * `DELETE /api/attachments/:id`: Fizyczne usunięcie pliku z dysku przy usunięciu załącznika w kartotece.

---

## 🔒 5. Bezpieczeństwo i ochrona danych (RODO)

1. **Uwierzytelnianie JWT i sesja `HttpOnly`**:
   * Tokeny podpisane algorytmem HMAC-SHA256 z 24-godzinnym czasem wygaśnięcia.
   * Serwer ustawia bezpieczne ciasteczko `HttpOnly` (`unaited_pfron_jwt_v1`, `SameSite=Lax`, `Secure` w produkcji) oraz obsługuje nagłówek `Authorization: Bearer <token>`; wylogowanie przez `POST /api/auth/logout` czyści ciasteczko sesyjne.
2. **Hashowanie haseł i ochrona przed nadużyciami**:
   * Hasła są hashowane przy użyciu `crypto.scrypt` z losową 16-bajtową solą i weryfikowane w czasie stałym (`timingSafeEqual`).
   * Middleware `express-rate-limit` ogranicza liczbę żądań dla logowania (`authLimiter`), tras API (`apiLimiter`) oraz plików statycznych (`staticLimiter`).
3. **Kontrola uprawnień (RBAC)**:
   * Podział na role: `Konsultant` (dostęp do wyszukiwarki, kartotek, rejestracji porad) oraz `Administrator` (pełen dostęp do `/admin`, konfiguracji bazy, zarządzania kontami i eksportu danych).
   * Blokady programowe (*Guardrails*): brak możliwości odebrania uprawnień samemu sobie oraz głównemu kontu systemowemu `spec-admin`.
4. **Anonimizacja eksportu i ochrona przed CSV Injection**:
   * Domyślny tryb eksportu zastępuje dane osobowe identyfikatorami anonimowymi (`DZWON-XXXXXX`) i czyści treść notatek z numerów PESEL, telefonów i e-maili.
   * Wszystkie komórki zaczynające się od znaków formuł (`=`, `+`, `-`, `@`) są prefiksowane apostrofem, uniemożliwiając wykonanie złośliwych makr w arkuszach Excel.
