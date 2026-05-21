# Image Compression using Huffman Coding

This project implements lossless image compression using a custom Huffman Coding algorithm in Java (Spring Boot) back-end, and a sleek, dynamic frontend using React, Vite, and glassmorphism.

## 🌟 Quick Start (Production Setup)
The project is already pre-packaged! You can run the entire frontend and backend as a single application without running npm or multiple terminals.
Just run:
```bash
cd backend
java -jar target/huffman-0.0.1-SNAPSHOT.jar
```
Then visit `http://localhost:8080` in your web browser!

## 📂 Project Structure

- `backend/`: Spring Boot Java application
- `frontend/`: Vite + React UI application
- `sample.jpg`: A sample image to test the compression

## 🚀 How to Run

### 1. Run the Backend (Spring Boot)

You will need Java 17+ installed.

1. Open a terminal and navigate to the `backend` directory:
   ```bash
   cd backend
   ```
2. Start the Spring Boot application using the wrapper:
   ```bash
   # On Windows
   .\mvnw.cmd spring-boot:run
   
   # On Mac/Linux
   ./mvnw spring-boot:run
   ```
   > The server will start on `http://localhost:8080`.

### 2. Run the Frontend (React + Vite)

You will need Node.js installed.

1. Open a new terminal and navigate to the `frontend` directory:
   ```bash
   cd frontend
   ```
2. Install the dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
   > The application will open in your browser, likely at `http://localhost:5173`.

## ⚙️ Core Logic (DAA Viva Important Notes)

- **Grayscale Conversion**: The image is first converted to grayscale since color images have 3 channels (R, G, B) which triples the complexity. The formula used is standard luminance: `0.299*R + 0.587*G + 0.114*B`.
- **Frequency Map Calculation**: We count how many times each pixel intensity (0-255) appears in the image.
- **Huffman Tree (Min-Heap)**: We push every item into a Minimum Priority Queue. At each step, we pop the two nodes with the lowest frequencies and merge them. This creates a tree where the most frequent colors have the shortest paths to the root.
- **Encoding**: Variable-length prefixes (like `01` or `110`) are assigned. The final size shows theoretical size savings.

## 🖼️ Features
- **Drag & Drop** File Upload
- Real-time previews of original images & generated variable-length bit strings.
- Metric calculation indicating **compression ratio**.
- File size limiting, error handling, and robust UX.
