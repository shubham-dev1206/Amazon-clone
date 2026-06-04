<?php
$servername = "localhost";
$username = "root";
$password = "";
$dbname = "myDB";

// Create connection
$conn = new mysqli($servername, $username, $password, $dbname);

// Check connection
if ($conn->connect_error) {
    die("Connection failed: " . $conn->connect_error);
}

// SQL to create table if it doesn't exist
$sql = "CREATE TABLE IF NOT EXISTS MyUsers (
    id INT(6) UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    firstname VARCHAR(30) NOT NULL,
    lastname VARCHAR(30) NOT NULL,
    gender VARCHAR(30) NOT NULL,
    email VARCHAR(50) NOT NULL,
    password VARCHAR(255) NOT NULL,
    phone VARCHAR(30) NOT NULL,
    reg_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
)";

if ($conn->query($sql) === TRUE) {
    // Table created successfully
} else {
    echo "Error creating table: " . $conn->error;
}

// Get form data
$firstName = $_POST['firstName'];
$lastName = $_POST['lastName'];
$gender = $_POST['gender'];
$email = $_POST['email'];
$password = password_hash($_POST['password'], PASSWORD_DEFAULT); // Hashing the password
$number = $_POST['number'];

// Prepare and bind
$stmt = $conn->prepare("INSERT INTO MyUsers (firstname, lastname, gender, password, email, phone) VALUES (?, ?, ?, ?, ?, ?)");
$stmt->bind_param("ssssss", $firstName, $lastName, $gender, $password, $email, $number);

$flag = false;
// Execute and check for success
if ($stmt->execute() === TRUE) {
    echo "Created your Successfully...";
	delay();
	echo"Done";
    // redirect($/Users/riddeshsaboo/developer/code/Amazon project);
    header('Location: http://localhost/Amazonproject/amazon.html ');
    die();
} 
else {
    echo "An error occured ! Please try again later ";
}

// Close the statement and connection
$stmt->close();
$conn->close();

function delay(){
	sleep(3);
}

function redirect($url) {
    header('Location: '.$url);
    die();
}
?>


