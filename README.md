# Personal Expense Tracker

## About the Project

Personal Expense Tracker is a simple mobile application developed using React Native with Expo and SQLite. The application allows users to record, view, update, delete, search, and filter their daily expenses.

This project was developed as part of Practical Tutorial 08 for the Mobile Application Development module. The main purpose of the practical was to learn how to use SQLite as local relational storage in a mobile application.

## Features

- Add a new expense
- View saved expenses
- Update an existing expense
- Delete an expense
- Search expenses by title
- Filter expenses by category
- Calculate the total expense amount
- Store data locally using SQLite
- Validate user input before saving data

## Expense Categories

The application supports the following expense categories:

- Food
- Transport
- Bills
- Other

## Technologies Used

- React Native
- Expo
- TypeScript
- Expo Router
- SQLite
- expo-sqlite

## Database

The application uses a local SQLite database.

The `expenses` table contains the following fields:

- `id` - Unique ID for each expense
- `title` - Name or description of the expense
- `amount` - Expense amount
- `category` - Expense category
- `date` - Date of the expense

The application uses SQL operations such as:

- `CREATE TABLE`
- `INSERT`
- `SELECT`
- `UPDATE`
- `DELETE`
- `SUM`
- `WHERE`

## Project Structure

```text
PersonalExpeceTracker/
│
├── app/
│   ├── _layout.tsx
│   └── index.tsx
│
├── db/
│   └── database.ts
│
├── Output_Screens/
│
├── README.md
├── package.json
└── .gitignore
```

## Installation

Clone the repository:

```bash
git clone <your-repository-url>
```

Move into the project directory:

```bash
cd PersonalExpeceTracker
```

Install dependencies:

```bash
npm install
```

Install SQLite if required:

```bash
npx expo install expo-sqlite
```

Run the application:

```bash
npx expo start
```

To clear the Expo cache and start the application:

```bash
npx expo start --clear
```

## How the Application Works

When the application starts, `SQLiteProvider` opens the SQLite database and initializes the `expenses` table if it does not already exist.

When the user adds an expense, the application validates the entered title and amount and then saves the data into the SQLite database.

The saved expenses are displayed in the application using a list. Users can search expenses by title and filter them by category.

When an expense card is selected, the expense details are loaded into the form so the user can update the record.

Users can also delete expenses. After every insert, update, or delete operation, the application reloads the data from SQLite so that the user interface stays synchronized with the database.

The total expense amount is calculated using the SQL `SUM()` function.

## CRUD Operations

The application demonstrates the four basic CRUD operations:

- **Create** - Add a new expense
- **Read** - Display saved expenses
- **Update** - Edit an existing expense
- **Delete** - Remove an expense

## Output Screens

Application output screenshots are stored inside the `Output_Screens` folder.

## Learning Outcomes

By completing this project, I learned how to:

- Create and initialize a SQLite database in an Expo application
- Design a relational database table
- Execute parameterized SQL queries
- Insert, retrieve, update, and delete data
- Use `WHERE` conditions for filtering
- Use the SQL `SUM()` function
- Connect SQLite with React Native UI components
- Use React state to update the interface after database operations
- Validate user inputs before saving data

## Conclusion

This practical provided hands-on experience with local relational data storage in a React Native mobile application. SQLite allows the application to store expense records directly on the device and access the data without requiring an internet connection.