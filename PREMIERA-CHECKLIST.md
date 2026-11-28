# Bramka publikacji dokumentów i sprzedaży — 28.11.2026
NIE PUBLIKOWAĆ tej gałęzi bez zatwierdzenia. Nazwa QuoteGo jest tymczasowa.
## P0: dane i prawa
- [ ] Potwierdzić pełną nazwę przedsiębiorcy, adres, NIP, kontakt, datę obowiązywania.
- [ ] Ustalić rzeczywiste regiony danych, dostawców, retencję i transfery; nie opierać się wyłącznie na lokalnym QA.
- [ ] Zweryfikować usunięcie konta i powiązanych rekordów oraz plików w rzeczywistym środowisku na koncie QA. Sprawdzić subskrypcję osobno.
- [ ] Potwierdzić linki HTTPS z aplikacji i Play Console; zachować stare URL oraz reset-hasla.html i schemat deep linku przy zmianie marki.
- [ ] Uzupełnić i zaakceptować umowę powierzenia (art. 28 RODO), listę podprocesorów i obsługę naruszeń.
- [ ] Sprawdzić Data safety z faktycznym AAB, SDK i konfiguracją produkcyjną.
## P0: sprzedaż
- [ ] Potwierdzić profil płatności i weryfikację sprzedawcy w Play Console; nie zmieniać danych bankowych automatycznie.
- [ ] Zatwierdzić okres trial, ceny miesięczną i roczną, warunki po wygaśnięciu. Nie publikować cen na stronie przed zatwierdzeniem.
- [ ] Skonfigurować produkty i plany bazowe dopiero po ustaleniu stabilnych identyfikatorów z implementacją aplikacji.
- [ ] Sprawdzić anulowanie, zwroty, płatności oczekujące, odzyskanie zakupu, wygaśnięcie, odnowienie, ochronę danych użytkownika i proces reklamacji.
- [ ] Zatwierdzić regulamin wraz z informacją o odstąpieniu i wzorem formularza. Przepisy konsumenckie mogą chronić także niektórych przedsiębiorców.
## P1: obsługa
- [ ] Zweryfikować skrzynkę pomocy i procedurę odpowiedzi; nie udostępniać danych klientów w zgłoszeniach.
- [ ] Ustalić nazwę i domenę, firmową pocztę, SPF/DKIM/DMARC, a następnie podmienić markę w całym serwisie.
## Źródła
- https://support.google.com/googleplay/android-developer/answer/13327111
- https://support.google.com/googleplay/android-developer/answer/10144311
- https://eur-lex.europa.eu/eli/reg/2016/679
- https://prawakonsumenta.uokik.gov.pl/prawo-odstapienia-od-umowy/
