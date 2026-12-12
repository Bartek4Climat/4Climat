-- =====================================================================
-- PROJEKT MIGRACJI DO OCENY — NIE URUCHAMIAĆ BEZ ZGODY BARTOSZA
-- 4Climat CRM · trwały zapis wariantu zaakceptowanego przez klienta
-- Data: 2026-12-12 · gałąź fix/wybrany-wariant
--
-- Cel: decyzję klienta zapisujemy raz. Umowa, zyskowność, rejestracja
-- urządzeń i raporty czytają ten sam zapis zamiast pytać o wariant od nowa.
--
-- Zmienia: dodaje 1 tabelę, 2 indeksy, 4 reguły RLS. Nie zmienia istniejących
-- tabel ani danych. offers.status zostaje bez zmian (zgodność wsteczna).
-- Kopia przed wdrożeniem: niepotrzebna dla istniejących danych (brak zmian),
-- ale zalecany eksport tabeli offers jako punkt odniesienia.
-- Wycofanie: sekcja DOWN na końcu pliku.
-- =====================================================================

-- ---------- UP ----------
begin;

create table if not exists public.offer_acceptances (
  id             uuid primary key default gen_random_uuid(),
  offer_id       uuid not null references public.offers(id) on delete restrict,
  offer_no       text,                       -- numer w chwili akceptacji (dla czytelności historii)
  version_number integer,                    -- wersja oferty (W01, W02 ...)
  client_id      text,                       -- jak w offers.client_id (text)
  -- wybrane warianty: [{group:'ac'|'hp', key, label, pdfNo, net}]
  -- zwykle 1 element; oferta z PC i klimatyzacją może mieć po jednym z każdej grupy
  variants       jsonb not null check (jsonb_typeof(variants) = 'array' and jsonb_array_length(variants) > 0),
  total_net      numeric(12,2) not null check (total_net >= 0),
  vat_rate       numeric(5,2),
  total_gross    numeric(12,2),
  decided_on     date not null default current_date,   -- data decyzji klienta (do raportów sprzedaży)
  note           text,
  needs_review   boolean not null default false,       -- dane historyczne bez jednoznacznego wyboru
  accepted_by    uuid not null default auth.uid(),
  accepted_email text default (auth.jwt() ->> 'email'),
  accepted_at    timestamptz not null default now(),
  revoked_at     timestamptz,                -- anulacja / zmiana decyzji (wiersz zostaje w historii)
  revoked_by     uuid,
  revoke_reason  text
);

-- jedna aktywna akceptacja na ofertę; równoczesny zapis z dwóch komputerów daje błąd 23505
create unique index if not exists offer_acceptances_one_active
  on public.offer_acceptances (offer_id) where revoked_at is null;
create index if not exists offer_acceptances_client on public.offer_acceptances (client_id);

alter table public.offer_acceptances enable row level security;

-- cały zespół widzi decyzje (wspólne kontakty i przejmowanie spraw)
create policy offer_acceptances_read on public.offer_acceptances
  for select to authenticated using (true);

-- każdy zalogowany członek zespołu zapisuje akceptację we własnym imieniu
create policy offer_acceptances_insert on public.offer_acceptances
  for insert to authenticated with check (accepted_by = auth.uid());

-- cofnięcie: autor albo właściciel (Bartosz/Tomasz przez is_team_owner); bez kasowania
create policy offer_acceptances_revoke on public.offer_acceptances
  for update to authenticated
  using (accepted_by = auth.uid() or is_team_owner(auth.jwt() ->> 'email'))
  with check (accepted_by = auth.uid() or is_team_owner(auth.jwt() ->> 'email'));

-- usuwanie wyłącznie przez właściciela (korekty błędnych wpisów)
create policy offer_acceptances_delete on public.offer_acceptances
  for delete to authenticated using (is_team_owner(auth.jwt() ->> 'email'));

commit;

-- ---------- SPRAWDZENIE PO WDROŻENIU (w transakcji wycofywanej) ----------
-- begin;
--   insert into offer_acceptances (offer_id, variants, total_net, accepted_by)
--     values ((select id from offers limit 1), '[{"group":"ac","key":"t","net":10000}]', 10000, auth.uid());
--   -- drugi aktywny wpis dla tej samej oferty musi dać błąd unique_violation
-- rollback;

-- ---------- DOWN (wycofanie) ----------
-- begin;
--   drop table if exists public.offer_acceptances;
-- commit;
-- Aplikacja na gałęzi fix/wybrany-wariant nie wymaga tej tabeli do działania.
