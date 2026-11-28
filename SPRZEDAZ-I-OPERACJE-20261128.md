# Sprzedaż i operacje — plan przedpremierowy
Stan odczytu 28.11.2026. Dokument wewnętrzny; nie publikować na stronie dla klientów.
## Google Play
Pakiet produkcyjny: com.quotego.standalone. Nie zmieniać identyfikatora ani klucza podpisującego przy rebrandingu. 
Proponowana struktura katalogu: jeden produkt pro, dwa odnawialne plany monthly i annual. Identyfikatory są propozycją, nie istniejącą konfiguracją; potwierdzić z kodem przed utworzeniem w Play Console. Cena miesięczna 39,99 PLN wg wcześniejszych ustaleń; cena roczna oraz długość i zasady trial wymagają potwierdzenia właściciela (nie publikować niezweryfikowanej ceny).
Trial aplikacyjny bez podawania karty to nie oferta automatycznie odnawiana przez Google. Nie uruchamiać obu niezależnie bez świadomej decyzji. Wyświetlać pełną cenę, okres, zasady odnowienia, anulowania i utraty dostępu. Nie ukrywać informacji o rocznej opłacie za przelicznikiem miesięcznym.
Kolejność: profil sprzedawcy i weryfikacja -> zgodność ID produktu z aplikacją -> plany bazowe -> konto license tester -> instalacja ze ścieżki wewnętrznej -> testy zakupów -> aktywacja publiczna dopiero po GO.
## Odbiór płatności
- Zakup miesięczny / roczny: poprawne prawo dostępu na serwerze, cena z Google Play, potwierdzenie zakupu.
- Oczekująca / odrzucona / anulowana płatność: nie nadaje nowego PRO.
- Odnowienie, anulowanie odnowienia, okres karencji, account hold, wygaśnięcie, zwrot, cofnięcie zakupu.
- Przywrócenie po reinstalacji, zmiana urządzenia, drugie konto aplikacji, brak internetu.
- Token przypisany do jednego konta; weryfikacja Google Play Developer API po stronie serwera, idempotencja, RTDN i okresowa rekonsyliacja.
- Nie zapisywać tokenów ani haseł w logach publicznych. Nie blokować dostępu do własnych dokumentów bez potwierdzenia zasad produktu.
## Ekonomia (orientacyjnie, nie księgowość)
Opłata Google za automatycznie odnawialne subskrypcje: standardowo 15%, z uwzględnieniem właściwych warunków programu i kraju. Nie traktować 85% ceny brutto jako wypłaty netto: podatki, zwroty i sposób rozliczeń zmieniają wynik. Przy 39,99 PLN, dla ilustracji gdy podstawą opłaty jest kwota bez 23% VAT, przychód po 15% prowizji wynosi około 27,64 PLN na miesiąc przed innymi kosztami i podatkiem dochodowym. To scenariusz, nie prognoza rozliczenia Google.
## Infrastruktura
**Decyzja właściciela z 28.11.2026: pozostajemy na FREE do rozpoczęcia płatnej sprzedaży.** Przejście na PRO po pierwszych płacących klientach, z potwierdzeniem kosztu i uwzględnieniem ewentualnego wcześniejszego ryzyka utraty dostępności. Przed premierą przygotować i sprawdzić własną kopię danych oraz odtworzenie poza produkcją. Nie zmieniać planu automatycznie.
Odczyt produkcyjny: 23 konta, baza 13 842 099 bajtów, 0 obiektów Storage. Organizacja Free, dwa projekty aktywne w eu-west-1. Nie zmieniono żadnych danych.
Pro od 25 USD/mies. organizacja; dodatkowy projekt i compute mogą zwiększać cenę. Zweryfikować rzeczywisty rachunek przed zmianą planu. Free: 1 GB Storage, 500 MB DB. Pro: 100 GB Storage, 8 GB dysku na projekt, 250 GB egress (oddzielna pula cached/uncached zgodnie z dokumentacją). Spend Cap nie jest globalną gwarancją maksymalnego rachunku. Kopie bazy nie obejmują samych plików Storage; ustalić niezależną kopię mediów i przetestować odzyskanie.
Przykład 100 użytkowników x 100 zdjęć x 0,5 MB = 5 GB nowych zdjęć; przy stałym dopływie co miesiąc 60 GB po roku bez usuwania. Założenia do zastąpienia pomiarem rzeczywistych zdjęć.
## Procedura operacyjna
Codziennie po starcie: Android Vitals, błędy płatności, zgłoszenia utraty danych, błędy synchronizacji. Co tydzień: koszty, egress, storage, retencja, skuteczność rejestracji i zakupów. Proponowane progi ostrzegawcze: 70/85/95% limitu i przekroczenie budżetu zatwierdzonego przez właściciela.
P0: podejrzenie wycieku danych, utrata dokumentacji, niewłaściwe saldo lub pobieranie opłat -> wstrzymać rollout, zabezpieczyć logi bez danych osobowych, ocenić zakres, uruchomić procedurę incydentu i odtworzenia. Nie kasować danych produkcyjnych na próbę.
Advisors: 7 tabel RLS bez polityki (INFO), 11 callable SECURITY DEFINER (WARN), 1 ostrzeżenie leaked password protection. Zweryfikować uprawnienia, auth.uid(), search_path i intencjonalność RPC; nie cofać grantów bez testów. Nie zmieniono konfiguracji.
## Źródła
- https://support.google.com/googleplay/android-developer/answer/140504
- https://support.google.com/googleplay/android-developer/answer/112622
- https://developer.android.com/google/play/billing/test
- https://developer.android.com/google/play/billing/backend
- https://supabase.com/pricing
- https://supabase.com/docs/guides/platform/cost-control
- https://supabase.com/docs/guides/database/database-linter
