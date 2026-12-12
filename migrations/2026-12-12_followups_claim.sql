-- 4Climat CRM · przejęcie kontaktu z kolejki Pulpitu (START §5: „Połączenie przejmuje jedna osoba, reszta widzi kto”)
-- Zatwierdzone przez Bartosza 2026-12-12. Dodaje 2 kolumny, nie zmienia danych ani reguł RLS.
-- Atomowość: aplikacja wykonuje UPDATE ... WHERE claimed_by IS NULL (PostgREST: &claimed_by=is.null);
-- przy dwóch równoczesnych kliknięciach tylko jedno zapytanie zmienia wiersz.
-- Przejęcie rozmowy NIE zmienia opiekuna klienta (clients.handler_email).

-- UP
alter table public.followups add column if not exists claimed_by text;        -- e-mail osoby, która przejęła kontakt
alter table public.followups add column if not exists claimed_at timestamptz;

-- DOWN
-- alter table public.followups drop column if exists claimed_at;
-- alter table public.followups drop column if exists claimed_by;
