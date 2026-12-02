(function (root) {
  "use strict";

  var indiaDate = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit"
  });

  function dateInIndia(instant) {
    var parts = Object.fromEntries(indiaDate.formatToParts(instant).map(function (part) {
      return [part.type, part.value];
    }));
    return [parts.year, parts.month, parts.day].join("-");
  }

  function shiftDate(date, offset) {
    var instant = new Date(date + "T00:00:00Z");
    instant.setUTCDate(instant.getUTCDate() + offset);
    return instant.toISOString().slice(0, 10);
  }

  function schedule(template, start) {
    return Object.assign({}, template, {
      start: start,
      end: shiftDate(start, template.days.length - 1),
      days: template.days.map(function (day, index) {
        var date = shiftDate(start, index);
        var weekday = new Date(date + "T00:00:00Z").getUTCDay();
        return Object.assign({}, day, {
          date: date,
          wd: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][weekday]
        });
      }),
      weeks: template.weeks.map(function (week) {
        var offset = (week.n - 1) * 7;
        return Object.assign({}, week, {
          from: shiftDate(start, offset),
          to: shiftDate(start, offset + week.days - 1)
        });
      })
    });
  }

  root.StudyCalendar = { dateInIndia: dateInIndia, schedule: schedule };
})(globalThis);
