# Student Management REST API

##  Project Objective
This project is a REST API built using Node.js http module to manage student records. It supports CRUD operations and follows REST principles.

##  How to Run
1. Install Node.js
2. Open terminal in project folder
3. Run:
   node server.js
4. Server will start on:
   http://localhost:3000

##  API Endpoints

- POST /students → Create a new student  
- GET /students → Get all students  
- GET /students/:id → Get student by ID  
- PUT /students/:id → Update student  
- DELETE /students/:id → Delete student  

 ## Validation Rules
- All fields are required  
- Email must be valid  
- Year must be between 1 and 4  

##  Error Handling
- 400 → Bad Request  
- 404 → Not Found  

##  Screenshots
(Add your Postman screenshots here)