
import { useEffect, useRef, useState } from "react";

function getCurrentMonth() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

function createDays() {
  return Array.from({ length: 30 }, (_, index) => ({
    day: index + 1,
    inTime: "",
    outTime: "",
    outings: [],
  }));
}

function loadStorage(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
}

function toMinutes(time) {
  if (!time) return null;

  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

function getDuration(start, end) {
  if (!start || !end) return null;

  let difference = toMinutes(end) - toMinutes(start);

  if (difference < 0) {
    difference += 24 * 60;
  }

  return difference;
}

function formatDuration(minutes) {
  return `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
}

function hasRecords(days) {
  return days.some(
    (day) =>
      day.inTime ||
      day.outTime ||
      day.outings.some((outing) => outing.start || outing.end)
  );
}

function MonthlyTracker() {
  const [employees, setEmployees] = useState(() =>
    loadStorage("monthlyTracker-employees", [])
  );

  const [records, setRecords] = useState(() =>
    loadStorage("monthlyTracker-records", {})
  );

  const [selectedEmployeeId, setSelectedEmployeeId] = useState("");
  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonth());
  const [newEmployeeName, setNewEmployeeName] = useState("");
  const [editingName, setEditingName] = useState("");

  const summaryRef = useRef(null);

  // Save employee list
  useEffect(() => {
    localStorage.setItem(
      "monthlyTracker-employees",
      JSON.stringify(employees)
    );
  }, [employees]);

  // Save employee records
  useEffect(() => {
    localStorage.setItem(
      "monthlyTracker-records",
      JSON.stringify(records)
    );
  }, [records]);

  const recordKey = selectedEmployeeId
    ? `${selectedEmployeeId}_${selectedMonth}`
    : "";

  const days = recordKey
    ? records[recordKey] || createDays()
    : createDays();

  const selectedEmployee = employees.find(
    (employee) => employee.id === selectedEmployeeId
  );

  // Lock employee name once any record has been entered
  const employeeLocked = selectedEmployee
    ? Object.keys(records).some(
        (key) =>
          key.startsWith(`${selectedEmployee.id}_`) &&
          hasRecords(records[key])
      )
    : false;

  // Add employee
  function addEmployee(e) {
    e.preventDefault();

    const name = newEmployeeName.trim();

    if (!name) return;

    const employee = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      name,
    };

    setEmployees((previous) => [...previous, employee]);
    setSelectedEmployeeId(employee.id);
    setNewEmployeeName("");
  }

  // Start editing employee name
  function startEditingName() {
    if (!employeeLocked && selectedEmployee) {
      setEditingName(selectedEmployee.name);
    }
  }

  // Save employee name
  function saveEmployeeName(e) {
    e.preventDefault();

    const name = editingName.trim();

    if (!name || employeeLocked) return;

    setEmployees((previous) =>
      previous.map((employee) =>
        employee.id === selectedEmployeeId
          ? { ...employee, name }
          : employee
      )
    );

    setEditingName("");
  }

  // Delete employee if no records exist
  function deleteEmployee() {
    if (!selectedEmployee || employeeLocked) return;

    const confirmed = window.confirm(
      `Delete ${selectedEmployee.name}?`
    );

    if (!confirmed) return;

    setEmployees((previous) =>
      previous.filter((employee) => employee.id !== selectedEmployeeId)
    );

    setSelectedEmployeeId("");
    setEditingName("");
  }

  // Update daily records
  function updateDays(updatedDays) {
    setRecords((previous) => ({
      ...previous,
      [recordKey]: updatedDays,
    }));
  }

  // Update shop arrival or departure
  function updateDay(dayIndex, field, value) {
    const updated = days.map((day, index) =>
      index === dayIndex
        ? { ...day, [field]: value }
        : day
    );

    updateDays(updated);
  }

  // Add outing
  function addOuting(dayIndex) {
    const updated = days.map((day, index) =>
      index === dayIndex
        ? {
            ...day,
            outings: [...day.outings, { start: "", end: "" }],
          }
        : day
    );

    updateDays(updated);
  }

  // Update outing time
  function updateOuting(dayIndex, outingIndex, field, value) {
    const updated = days.map((day, index) =>
      index === dayIndex
        ? {
            ...day,
            outings: day.outings.map((outing, i) =>
              i === outingIndex
                ? { ...outing, [field]: value }
                : outing
            ),
          }
        : day
    );

    updateDays(updated);
  }

  // Remove outing
  function removeOuting(dayIndex, outingIndex) {
    const updated = days.map((day, index) =>
      index === dayIndex
        ? {
            ...day,
            outings: day.outings.filter(
              (_, i) => i !== outingIndex
            ),
          }
        : day
    );

    updateDays(updated);
  }

  // Enter moves to the next time field
  function handleEnter(e) {
    if (e.key !== "Enter") return;

    e.preventDefault();

    const container = e.currentTarget.closest(".monthly-tracker");

    const inputs = Array.from(
      container.querySelectorAll('input[type="time"]')
    );

    const currentIndex = inputs.indexOf(e.currentTarget);
    const nextInput = inputs[currentIndex + 1];

    if (nextInput) {
      nextInput.focus({ preventScroll: true });

      nextInput.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });

      return;
    }

    // Final time field of Day 30: return to Monthly Summary
    if (summaryRef.current) {
      summaryRef.current.focus({ preventScroll: true });

      summaryRef.current.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  }

  // Calculate daily summaries without modifying variables during render
  const dailySummaries = days.map((day) => {
    const shopMinutes = getDuration(day.inTime, day.outTime);

    const outingMinutes = day.outings.reduce((total, outing) => {
      if (outing.start && outing.end) {
        return total + getDuration(outing.start, outing.end);
      }

      return total;
    }, 0);

    const incompleteOuting = day.outings.some(
      (outing) =>
        (outing.start && !outing.end) ||
        (!outing.start && outing.end)
    );

    const invalid =
      shopMinutes !== null && outingMinutes > shopMinutes;

    return {
      shopMinutes,
      outingMinutes,
      incompleteOuting,
      invalid,
      workingMinutes:
        shopMinutes !== null && !invalid
          ? shopMinutes - outingMinutes
          : null,
      outingCount: day.outings.filter(
        (outing) => outing.start && outing.end
      ).length,
    };
  });

  // Calculate monthly totals using reduce()
  const totalShopMinutes = dailySummaries.reduce(
    (total, day) => total + (day.shopMinutes ?? 0),
    0
  );

  const totalOutingMinutes = dailySummaries.reduce(
    (total, day) => total + day.outingMinutes,
    0
  );

  const totalWorkingMinutes = dailySummaries.reduce(
    (total, day) => total + (day.workingMinutes ?? 0),
    0
  );

  const totalOutings = dailySummaries.reduce(
    (total, day) => total + day.outingCount,
    0
  );

  return (
    <main className="calculator-container monthly-tracker">
      <h2>Monthly Work & Outing Tracker</h2>

      <p className="tracker-description">
        Record working hours and outings separately for each employee.
      </p>

      {/* Employee Management */}
      <section className="employee-section">
        <h3>Employee Management</h3>

        <form className="employee-add-form" onSubmit={addEmployee}>
          <input
            type="text"
            placeholder="Enter employee name"
            value={newEmployeeName}
            onChange={(e) => setNewEmployeeName(e.target.value)}
          />

          <button type="submit">Add Employee</button>
        </form>

        {employees.length > 0 && (
          <>
            <div className="form-group">
              <label htmlFor="employeeSelect">Select Employee</label>

              <select
                id="employeeSelect"
                value={selectedEmployeeId}
                onChange={(e) => {
                  setSelectedEmployeeId(e.target.value);
                  setEditingName("");
                }}
              >
                <option value="">Choose an employee</option>

                {employees.map((employee) => (
                  <option key={employee.id} value={employee.id}>
                    {employee.name}
                  </option>
                ))}
              </select>
            </div>

            {selectedEmployee && (
              <div className="employee-name-area">
                {employeeLocked ? (
                  <p className="name-locked">
                    <span>🔒</span> Employee name locked:{" "}
                    <strong>{selectedEmployee.name}</strong>
                  </p>
                ) : editingName !== "" ? (
                  <form
                    className="employee-edit-form"
                    onSubmit={saveEmployeeName}
                  >
                    <input
                      value={editingName}
                      onChange={(e) => setEditingName(e.target.value)}
                      placeholder="Employee name"
                    />

                    <button type="submit">Save Name</button>

                    <button
                      type="button"
                      className="secondary-button"
                      onClick={() => setEditingName("")}
                    >
                      Cancel
                    </button>
                  </form>
                ) : (
                  <div className="employee-actions">
                    <button
                      type="button"
                      className="secondary-button"
                      onClick={startEditingName}
                    >
                      Edit Name
                    </button>

                    <button
                      type="button"
                      className="delete-employee"
                      onClick={deleteEmployee}
                    >
                      Delete Employee
                    </button>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </section>

      {!selectedEmployeeId ? (
        <p className="tracker-empty">
          Add an employee or select an existing employee to begin.
        </p>
      ) : (
        <>
          {/* Month Selector */}
          <div className="month-selector">
            <label htmlFor="trackerMonth">Select Month</label>

            <input
              type="month"
              id="trackerMonth"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
            />
          </div>

          {/* Monthly Summary */}
          <section
            className="monthly-summary"
            ref={summaryRef}
            tabIndex={-1}
          >
            <h3>Monthly Summary — {selectedEmployee.name}</h3>

            <div className="summary-grid">
              <div className="summary-card">
                <span>Total Shop Time</span>
                <strong>{formatDuration(totalShopMinutes)}</strong>
              </div>

              <div className="summary-card">
                <span>Total Outing Time</span>
                <strong>{formatDuration(totalOutingMinutes)}</strong>
              </div>

              <div className="summary-card">
                <span>Actual Working Time</span>
                <strong>{formatDuration(totalWorkingMinutes)}</strong>
              </div>

              <div className="summary-card">
                <span>Total Outings</span>
                <strong>{totalOutings}</strong>
              </div>
            </div>
          </section>

          {/* Daily Records */}
          <div className="days-list">
            {days.map((day, index) => {
              const summary = dailySummaries[index];

              return (
                <section className="tracker-day" key={day.day}>
                  <h3>Day {day.day}</h3>

                  <div className="tracker-time-grid">
                    <div className="form-group">
                      <label>Shop Arrival</label>

                      <input
                        type="time"
                        value={day.inTime}
                        onChange={(e) =>
                          updateDay(index, "inTime", e.target.value)
                        }
                        onKeyDown={handleEnter}
                      />
                    </div>

                    <div className="form-group">
                      <label>Shop Departure</label>

                      <input
                        type="time"
                        value={day.outTime}
                        onChange={(e) =>
                          updateDay(index, "outTime", e.target.value)
                        }
                        onKeyDown={handleEnter}
                      />
                    </div>
                  </div>

                  {/* Outings */}
                  <div className="outing-section">
                    <h4>Outings</h4>

                    {day.outings.map((outing, outingIndex) => (
                      <div className="outing-row" key={outingIndex}>
                        <div className="form-group">
                          <label>Leaving Time</label>

                          <input
                            type="time"
                            value={outing.start}
                            onChange={(e) =>
                              updateOuting(
                                index,
                                outingIndex,
                                "start",
                                e.target.value
                              )
                            }
                            onKeyDown={handleEnter}
                          />
                        </div>

                        <div className="form-group">
                          <label>Returning Time</label>

                          <input
                            type="time"
                            value={outing.end}
                            onChange={(e) =>
                              updateOuting(
                                index,
                                outingIndex,
                                "end",
                                e.target.value
                              )
                            }
                            onKeyDown={handleEnter}
                          />
                        </div>

                        <button
                          type="button"
                          className="remove-outing"
                          onClick={() =>
                            removeOuting(index, outingIndex)
                          }
                        >
                          Remove
                        </button>
                      </div>
                    ))}

                    <button
                      type="button"
                      className="add-outing"
                      onClick={() => addOuting(index)}
                    >
                      + Add Outing
                    </button>
                  </div>

                  {/* Daily Summary */}
                  <div className="daily-summary">
                    <span>
                      Shop Time:{" "}
                      <strong>
                        {summary.shopMinutes === null
                          ? "—"
                          : formatDuration(summary.shopMinutes)}
                      </strong>
                    </span>

                    <span>
                      Outing Time:{" "}
                      <strong>
                        {formatDuration(summary.outingMinutes)}
                      </strong>
                    </span>

                    <span>
                      Working Time:{" "}
                      <strong>
                        {summary.workingMinutes === null
                          ? "—"
                          : formatDuration(summary.workingMinutes)}
                      </strong>
                    </span>
                  </div>

                  {summary.incompleteOuting && (
                    <p className="tracker-warning">
                      Please enter both times for every outing.
                    </p>
                  )}

                  {summary.invalid && (
                    <p className="tracker-warning">
                      Outing time exceeds shop time. This day's working time
                      is excluded from the monthly total.
                    </p>
                  )}
                </section>
              );
            })}
          </div>
        </>
      )}
    </main>
  );
}

export default MonthlyTracker;
