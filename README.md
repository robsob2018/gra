# Dopasuj pojęcia IT

Edukacyjna gra webowa typu drag and drop przygotowana jako statyczna strona dla GitHub Pages. Użytkownik dopasowuje pojęcia do definicji, sprawdza wynik, poprawia błędy i może przełączać poziomy.

## Pliki projektu

- `index.html` - struktura strony i elementy interfejsu.
- `style.css` - responsywny wygląd aplikacji.
- `script.js` - dane gry, logika poziomów, drag and drop, wynik i walidacja.
- `README.md` - instrukcja uruchomienia i publikacji.

## Jak uruchomić lokalnie

1. Pobierz albo sklonuj projekt na komputer.
2. Otwórz plik `index.html` w nowoczesnej przeglądarce.
3. Nie jest wymagany backend, serwer lokalny ani instalowanie zależności.

## Jak wrzucić projekt na GitHub

1. Utwórz nowe repozytorium na GitHub.
2. W katalogu projektu uruchom:

```bash
git init
git add index.html style.css script.js README.md
git commit -m "Add educational drag and drop game"
git branch -M main
git remote add origin https://github.com/TWOJ-LOGIN/NAZWA-REPOZYTORIUM.git
git push -u origin main
```

3. Zamień `TWOJ-LOGIN` i `NAZWA-REPOZYTORIUM` na właściwe dane.

## Jak włączyć GitHub Pages

1. Wejdź w repozytorium na GitHub.
2. Otwórz `Settings`.
3. W menu bocznym wybierz `Pages`.
4. W polu `Source` wybierz `Deploy from a branch`.
5. W polu `Branch` wybierz `main`.
6. W polu folderu wybierz `/root`.
7. Zapisz ustawienia.

Po krótkiej chwili GitHub pokaże adres opublikowanej strony.

## Jak zmienić zestaw pytań

Dane gry znajdują się w `script.js` w obiekcie `levels`. Każdy poziom ma tablicę `items`, a każdy element ma pola:

```js
{
  id: 'html',
  term: 'HTML',
  definition: 'Język znaczników opisujący strukturę strony internetowej.'
}
```

Zasady edycji:

- `id` musi być unikalne w obrębie poziomu.
- `term` to tekst na przeciąganym kafelku.
- `definition` to opis widoczny w polu docelowym.
- Aby dopasowanie działało, kafelek jest poprawny wtedy, gdy jego `id` odpowiada polu definicji z tym samym `id`.

## Jak rozbudować grę o kolejne poziomy

1. Dodaj nowy wpis w obiekcie `levels` w `script.js`, np.:

```js
algorithms: {
  title: 'Poziom 3: algorytmy',
  items: [
    {
      id: 'loop',
      term: 'Pętla',
      definition: 'Instrukcja powtarzająca blok kodu.'
    }
  ]
}
```

2. Dodaj opcję w `index.html` do listy `select`:

```html
<option value="algorithms">Poziom 3: algorytmy</option>
```

3. Upewnij się, że wartość `value` w opcji jest taka sama jak klucz poziomu w `script.js`.

Możesz dodawać dowolną liczbę poziomów i elementów, ale dla wygody na małych ekranach najlepiej utrzymywać krótkie definicje.
