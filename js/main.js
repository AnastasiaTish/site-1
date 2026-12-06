// js/main.js
(() => {
  "use strict";

  const filters = document.getElementById("tour-filters");
  if (!filters) return;

  const typeSelect = document.getElementById("filter-type");
  const daysSelect = document.getElementById("filter-days");
  const dateSelect = document.getElementById("filter-date");
  const count = document.getElementById("tour-count");
  const reset = document.getElementById("clear-filters");

  const dateLabels = new Map();
  const tours = Array.from(
    document.querySelectorAll("#tour-list > article"),
    (card) => {
      const dates = new Set();
      for (const time of card.querySelectorAll(".tour-dates time[datetime]")) {
        dates.add(time.dateTime);
        dateLabels.set(time.dateTime, time.textContent.trim());
      }
      return {
        card,
        types: card.dataset.types.split("|"),
        days: card.dataset.days,
        dates
      };
    }
  );

  const types = new Set(tours.flatMap((tour) => tour.types));
  for (const type of [...types].sort((a, b) => a.localeCompare(b, "ru"))) {
    typeSelect.add(new Option(type, type));
  }

  const durations = new Set(tours.map((tour) => tour.days));
  const pluralRules = new Intl.PluralRules("ru");
  const dayWords = { one: "день", few: "дня", many: "дней", other: "дня" };
  for (const days of [...durations].sort((a, b) => Number(a) - Number(b))) {
    const word = dayWords[pluralRules.select(Number(days))];
    daysSelect.add(new Option(`${days} ${word}`, days));
  }

  // Даты в формате ГГГГ-ММ-ДД сортируются без преобразования часового пояса.
  for (const date of [...dateLabels.keys()].sort()) {
    dateSelect.add(new Option(dateLabels.get(date), date));
  }

  function applyFilters() {
    const type = typeSelect.value;
    const days = daysSelect.value;
    const date = dateSelect.value;
    let matches = 0;

    for (const tour of tours) {
      const visible =
        (!type || tour.types.includes(type)) &&
        (!days || tour.days === days) &&
        (!date || tour.dates.has(date));

      tour.card.hidden = !visible;
      if (visible) matches++;
    }

    count.textContent = matches
      ? `Найдено туров: ${matches} из ${tours.length}.`
      : "Туров с такими параметрами нет. Измените или сбросьте фильтры.";
  }

  filters.addEventListener("change", applyFilters);
  reset.addEventListener("click", () => {
    typeSelect.value = "";
    daysSelect.value = "";
    dateSelect.value = "";
    applyFilters();
  });

  applyFilters();
  filters.hidden = false;
})();
