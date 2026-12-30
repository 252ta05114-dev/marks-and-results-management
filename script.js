
let results = JSON.parse(
    localStorage.getItem("studentResults")
) || [];

const form = document.getElementById("marksForm");
const table = document.getElementById("resultTable");
const search = document.getElementById("search");

const subjectIds = ["math", "dbms", "cn", "os", "java"];

function saveData() {
    localStorage.setItem(
        "studentResults",
        JSON.stringify(results)
    );
}

// Calculate total, percentage and grade
function calculateResult(marks) {
    const total = marks.reduce((sum, mark) => sum + mark, 0);

    const percentage = total / 5;

    const passed = marks.every(mark => mark >= 35);

    let grade;

    if (!passed) {
        grade = "F";
    } else if (percentage >= 90) {
        grade = "A+";
    } else if (percentage >= 80) {
        grade = "A";
    } else if (percentage >= 70) {
        grade = "B";
    } else if (percentage >= 60) {
        grade = "C";
    } else if (percentage >= 50) {
        grade = "D";
    } else {
        grade = "E";
    }

    return {
        total,
        percentage,
        grade,
        status: passed ? "Pass" : "Fail"
    };
}

// Display student results
function displayResults(data = results) {
    table.innerHTML = "";

    data.forEach(student => {
        const row = document.createElement("tr");

        const cells = [
            student.roll,
            student.name,
            student.department,
            student.total + "/500",
            student.percentage.toFixed(2) + "%",
            student.grade,
            student.status
        ];

        cells.forEach((value, index) => {
            const td = document.createElement("td");
            td.textContent = value;

            if (index === 6) {
                td.className =
                    student.status === "Pass" ? "pass" : "fail";
            }

            row.appendChild(td);
        });

        const actionCell = document.createElement("td");

        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.className = "edit-btn";
        editButton.onclick = () => editResult(student.id);

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";
        deleteButton.onclick = () => deleteResult(student.id);

        actionCell.append(editButton, deleteButton);
        row.appendChild(actionCell);

        table.appendChild(row);
    });

    // Update dashboard
    document.getElementById("totalStudents").textContent =
        results.length;

    document.getElementById("passedStudents").textContent =
        results.filter(s => s.status === "Pass").length;

    document.getElementById("failedStudents").textContent =
        results.filter(s => s.status === "Fail").length;
}

// Add or update result
form.addEventListener("submit", function(event) {
    event.preventDefault();

    const id = document.getElementById("editId").value;

    const name = document.getElementById("name").value.trim();
    const roll = document.getElementById("roll").value.trim();
    const department = document.getElementById("department").value;
    const semester = document.getElementById("semester").value;

    const marks = subjectIds.map(subject =>
        Number(document.getElementById(subject).value)
    );

    // Validate marks
    if (marks.some(mark =>
        !Number.isFinite(mark) || mark < 0 || mark > 100
    )) {
        alert("Enter marks between 0 and 100.");
        return;
    }

    // Check duplicate roll numbers
    const duplicate = results.some(student =>
        student.roll.toLowerCase() === roll.toLowerCase()
        && student.id !== id
    );

    if (duplicate) {
        alert("Roll number already exists!");
        return;
    }

    const calculated = calculateResult(marks);

    const student = {
        id: id || Date.now().toString(),
        name,
        roll,
        department,
        semester,
        marks,
        total: calculated.total,
        percentage: calculated.percentage,
        grade: calculated.grade,
        status: calculated.status
    };

    if (id) {
        const index = results.findIndex(s => s.id === id);

        if (index !== -1) {
            results[index] = student;
        }

        alert("Result updated successfully!");
    } else {
        results.push(student);
        alert("Result added successfully!");
    }

    saveData();
    displayResults();
    resetForm();
});

// Edit result
function editResult(id) {
    const student = results.find(s => s.id === id);

    if (!student) return;

    document.getElementById("editId").value = student.id;
    document.getElementById("name").value = student.name;
    document.getElementById("roll").value = student.roll;
    document.getElementById("department").value = student.department;
    document.getElementById("semester").value = student.semester;

    subjectIds.forEach((subject, index) => {
        document.getElementById(subject).value =
            student.marks[index];
    });

    document.getElementById("formTitle").textContent =
        "Update Student Result";

    document.getElementById("submitBtn").textContent =
        "Update Result";

    document.getElementById("cancelBtn").hidden = false;

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

// Delete result
function deleteResult(id) {
    if (confirm("Are you sure you want to delete this result?")) {
        results = results.filter(student => student.id !== id);

        saveData();
        displayResults();

        alert("Result deleted successfully!");
    }
}

// Reset form
function resetForm() {
    form.reset();

    document.getElementById("editId").value = "";

    document.getElementById("formTitle").textContent =
        "Add Student Marks";

    document.getElementById("submitBtn").textContent =
        "Add Result";

    document.getElementById("cancelBtn").hidden = true;
}

// Cancel edit
document.getElementById("cancelBtn").addEventListener(
    "click",
    resetForm
);

// Search student
search.addEventListener("input", function() {
    const keyword = search.value.toLowerCase();

    const filtered = results.filter(student =>
        student.name.toLowerCase().includes(keyword) ||
        student.roll.toLowerCase().includes(keyword)
    );

    displayResults(filtered);
});

// Load saved results
displayResults();
