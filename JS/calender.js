
document.addEventListener("DOMContentLoaded", function () {

    const grid = document.getElementById("calendarGrid");
    const monthTitle = document.getElementById("monthTitle");
    const selectedDateTitle = document.getElementById("selectedDateTitle");
    const selectedDayEvents = document.getElementById("selectedDayEvents");
    const selectedDayCount = document.getElementById("selectedDayCount");
    const upcomingEvents = document.getElementById("upcomingEvents");
    const monthEventCount = document.getElementById("monthEventCount");

    const dialog = document.getElementById("eventDialog");
    const form = document.getElementById("eventForm");

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let displayedMonth = new Date(
        today.getFullYear(),
        today.getMonth(),
        1
    );

    let selectedDate = new Date(today);


    // DATE FUNCTIONS

    function dateKey(date) {

        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}`;
    }


    function parseDate(value) {

        const [year, month, day] = value.split("-").map(Number);

        return new Date(year, month - 1, day);
    }


    // LOAD SAVED EVENTS

    function readEvents() {

        try {
            return JSON.parse(
                localStorage.getItem("photographicallyEvents") || "[]"
            );
        } catch (error) {
            return [];
        }

    }

    let events = readEvents();


    function saveEvents() {

        localStorage.setItem(
            "photographicallyEvents",
            JSON.stringify(events)
        );

    }


    // EVENT INFORMATION

    function typeLabel(type) {

        if (type === "shoot") return "Photoshoot";
        if (type === "meetup") return "Meetup";

        return "Personal";
    }


    function eventsOn(date) {

        const key = dateKey(date);

        return events
            .filter(event => event.date === key)
            .sort((a, b) => a.time.localeCompare(b.time));

    }


    function formatTime(value) {

        if (!value) return "Time not set";

        const [hours, minutes] = value.split(":").map(Number);

        const date = new Date();

        date.setHours(hours, minutes, 0, 0);

        return date.toLocaleTimeString([], {
            hour: "numeric",
            minute: "2-digit"
        });

    }


    // DRAW CALENDAR

    function renderCalendar() {

        const year = displayedMonth.getFullYear();
        const month = displayedMonth.getMonth();

        monthTitle.textContent = displayedMonth.toLocaleDateString(
            [],
            { month: "long", year: "numeric" }
        );

        grid.querySelectorAll(".day-cell").forEach(cell => cell.remove());

        const firstDay = new Date(year, month, 1);

        const start = new Date(
            year,
            month,
            1 - firstDay.getDay()
        );


        // Create 42 calendar days

        for (let i = 0; i < 42; i++) {

            const date = new Date(start);

            date.setDate(start.getDate() + i);

            const cell = document.createElement("button");

            cell.type = "button";
            cell.className = "day-cell";

            if (date.getMonth() !== month) {
                cell.classList.add("outside-month");
            }

            if (dateKey(date) === dateKey(today)) {
                cell.classList.add("today");
            }

            if (dateKey(date) === dateKey(selectedDate)) {
                cell.classList.add("selected");
            }


            const number = document.createElement("span");

            number.className = "day-number";
            number.textContent = date.getDate();

            cell.appendChild(number);


            // Display event markers

            const dayEvents = eventsOn(date);

            if (dayEvents.length > 0) {

                const markers = document.createElement("span");

                markers.className = "day-markers";

                dayEvents.slice(0, 3).forEach(event => {

                    const marker = document.createElement("i");

                    marker.className = `day-marker ${event.type}`;

                    markers.appendChild(marker);

                });

                cell.appendChild(markers);

            }


            // Select a day

            cell.addEventListener("click", function () {

                selectedDate = new Date(date);

                renderCalendar();
                renderSchedule();

            });

            grid.appendChild(cell);

        }


        // Count monthly events

        const count = events.filter(event => {

            const date = parseDate(event.date);

            return date.getMonth() === month &&
                   date.getFullYear() === year;

        }).length;

        monthEventCount.textContent = count;

    }


    // CREATE EVENT CARD

    function createEventCard(event) {

        const item = document.createElement("article");

        item.className = "event-item";


        const time = document.createElement("span");

        time.className = "event-time";
        time.textContent = formatTime(event.time);


        const details = document.createElement("div");

        details.className = "event-details";


        const title = document.createElement("strong");

        title.textContent = event.title;


        const location = document.createElement("p");

        location.textContent = event.location || "Location not added";


        const type = document.createElement("span");

        type.className = `event-type ${event.type}`;
        type.textContent = typeLabel(event.type);


        details.append(title, location, type);

        item.append(time, details);

        return item;

    }


    // DISPLAY SCHEDULE

    function renderSchedule() {

        selectedDateTitle.textContent =
            selectedDate.toLocaleDateString([], {
                month: "short",
                day: "numeric"
            });


        const dayEvents = eventsOn(selectedDate);

        selectedDayCount.textContent = dayEvents.length;

        selectedDayEvents.replaceChildren();


        if (dayEvents.length === 0) {

            const empty = document.createElement("div");

            empty.className = "empty-state";

            empty.textContent =
                "Nothing planned for this day yet. Add an event to get started.";

            selectedDayEvents.appendChild(empty);

        } else {

            dayEvents.forEach(event => {

                selectedDayEvents.appendChild(
                    createEventCard(event)
                );

            });

        }


        // Upcoming events

        const nextWeek = new Date(today);

        nextWeek.setDate(today.getDate() + 7);

        const nextEvents = events
            .filter(event => {

                return event.date >= dateKey(today) &&
                       event.date <= dateKey(nextWeek);

            })
            .sort((a, b) => {

                return `${a.date}T${a.time}`.localeCompare(
                    `${b.date}T${b.time}`
                );

            })
            .slice(0, 5);


        upcomingEvents.replaceChildren();


        if (nextEvents.length === 0) {

            const empty = document.createElement("div");

            empty.className = "empty-state";

            empty.textContent =
                "No upcoming events in the next 7 days.";

            upcomingEvents.appendChild(empty);

        } else {

            nextEvents.forEach(event => {

                const item = document.createElement("div");

                item.className = "upcoming-item";


                const date = parseDate(event.date);

                const dateBox = document.createElement("div");

                dateBox.className = "upcoming-date";


                const day = document.createElement("strong");

                day.textContent = date.getDate();


                const month = document.createElement("span");

                month.textContent = date.toLocaleDateString([], {
                    month: "short"
                });


                dateBox.append(day, month);


                const info = document.createElement("div");

                const title = document.createElement("strong");

                title.textContent = event.title;


                const meta = document.createElement("p");

                meta.textContent =
                    `${formatTime(event.time)} · ${event.location || typeLabel(event.type)}`;


                info.append(title, meta);

                item.append(dateBox, info);


                // Click upcoming event to open its date

                item.addEventListener("click", function () {

                    selectedDate = parseDate(event.date);

                    displayedMonth = new Date(
                        selectedDate.getFullYear(),
                        selectedDate.getMonth(),
                        1
                    );

                    renderCalendar();
                    renderSchedule();

                });


                upcomingEvents.appendChild(item);

            });

        }

    }


    // OPEN AND CLOSE EVENT WINDOW

    function openDialog() {

        document.getElementById("eventDate").value =
            dateKey(selectedDate);

        dialog.showModal();

        document.getElementById("eventTitle").focus();

    }


    function closeDialog() {

        dialog.close();

    }


    document.getElementById("addEventTop")
        .addEventListener("click", openDialog);

    document.getElementById("addEventSidebar")
        .addEventListener("click", openDialog);

    document.getElementById("closeDialog")
        .addEventListener("click", closeDialog);

    document.getElementById("cancelEvent")
        .addEventListener("click", closeDialog);


    // CHANGE MONTH

    document.getElementById("prevMonth")
        .addEventListener("click", function () {

            displayedMonth.setMonth(
                displayedMonth.getMonth() - 1
            );

            renderCalendar();

        });


    document.getElementById("nextMonth")
        .addEventListener("click", function () {

            displayedMonth.setMonth(
                displayedMonth.getMonth() + 1
            );

            renderCalendar();

        });


    // RETURN TO TODAY

    document.getElementById("todayButton")
        .addEventListener("click", function () {

            selectedDate = new Date(today);

            displayedMonth = new Date(
                today.getFullYear(),
                today.getMonth(),
                1
            );

            renderCalendar();
            renderSchedule();

        });


    // SAVE NEW EVENT

    form.addEventListener("submit", function (event) {

        event.preventDefault();

        if (!form.reportValidity()) return;


        const newEvent = {

            id: Date.now(),

            title: document.getElementById("eventTitle")
                .value.trim(),

            type: document.getElementById("eventType")
                .value,

            date: document.getElementById("eventDate")
                .value,

            time: document.getElementById("eventTime")
                .value,

            location: document.getElementById("eventLocation")
                .value.trim(),

            notes: document.getElementById("eventNotes")
                .value.trim()

        };


        if (!newEvent.title || !newEvent.date || !newEvent.time) {
            return;
        }


        events.push(newEvent);

        saveEvents();


        selectedDate = parseDate(newEvent.date);

        displayedMonth = new Date(
            selectedDate.getFullYear(),
            selectedDate.getMonth(),
            1
        );


        form.reset();

        closeDialog();

        renderCalendar();
        renderSchedule();

    });


    // INITIALIZE CALENDAR

    renderCalendar();

    renderSchedule();

});
