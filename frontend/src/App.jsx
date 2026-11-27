
import { useMemo, useState } from "react";
import axios from "axios";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useNavigate,
} from "react-router-dom";

import "./App.css";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

// Sample book catalogue
const books = [
  {
    id: 1,
    code: "AWT",
    title: "Advanced Web Technologies",
    rack: "Rack A1",
    shelf: "Shelf 1",
    available: true,
  },
  {
    id: 2,
    code: "DAA",
    title: "Design and Analysis of Algorithms",
    rack: "Rack A2",
    shelf: "Shelf 1",
    available: true,
  },
  {
    id: 3,
    code: "NSS",
    title: "Network Security and Cryptography",
    rack: "Rack A3",
    shelf: "Shelf 1",
    available: true,
  },
  {
    id: 4,
    code: "WAS",
    title: "Web Application and Security",
    rack: "Rack A4",
    shelf: "Shelf 1",
    available: true,
  },
  {
    id: 5,
    code: "CCS",
    title: "Cloud Computing and Security",
    rack: "Rack A5",
    shelf: "Shelf 1",
    available: true,
  },
  {
    id: 6,
    code: "CLE",
    title: "Cyber Law and Ethics",
    rack: "Rack A6",
    shelf: "Shelf 1",
    available: true,
  },
  {
    id: 7,
    code: "SM",
    title: "Server Management",
    rack: "Rack A7",
    shelf: "Shelf 1",
    available: true,
  },
  {
    id: 8,
    code: "WDT",
    title: "Web Development and Technology",
    rack: "Rack A8",
    shelf: "Shelf 1",
    available: true,
  },
  {
    id: 9,
    code: "EH",
    title: "Ethical Hacking",
    rack: "Rack A9",
    shelf: "Shelf 1",
    available: true,
  },
  {
    id: 10,
    code: "MKL",
    title: "Mastering in Kali Linux",
    rack: "Rack A10",
    shelf: "Shelf 1",
    available: true,
  },
];

// Student login page
function Login() {
  const navigate = useNavigate();

  const [enrollmentNumber, setEnrollmentNumber] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (event) => {
    event.preventDefault();
    setError("");

    if (!enrollmentNumber.trim() || !password) {
      setError("Please enter your enrollment number and password.");
      return;
    }

    try {
      setLoading(true);

      const response = await axios.post(`${API_URL}/auth/login`, {
        enrollmentNumber: enrollmentNumber.trim(),
        password,
      });

      const { token, student } = response.data;

      if (!token || !student) {
        setError("Invalid response from server. Please try again.");
        return;
      }

      localStorage.setItem("libraryToken", token);
      localStorage.setItem("libraryStudent", JSON.stringify(student));

      navigate("/dashboard");
    } catch (error) {
      setError(
        error.response?.data?.message ||
          "Login failed. Please check your enrollment number and password."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      {/* Left side university image */}
      <div className="login-image">
        <img
          src="/marwadi-login-campus.png"
          alt="Marwadi University Library"
        />
      </div>

      {/* Right side login panel */}
      <div className="login-content teal-login-content">
        <div className="teal-decoration"></div>
        <div className="orange-pattern"></div>

        <div className="login-box teal-login-box">
          <div className="teal-brand">
            <img
              src="/marwadi-brand.png"
              alt="Marwadi University and NAAC A+"
            />
          </div>

          <div className="teal-login-heading">
            <h1>Login</h1>
            <p>STUDENT LIBRARY PORTAL</p>
            <div className="teal-gold-line"></div>
          </div>

          <form onSubmit={handleLogin}>
            <div className="form-group teal-form-group">
              <label htmlFor="enrollmentNumber">
                Enrollment Number
              </label>

              <input
                id="enrollmentNumber"
                type="text"
                placeholder="Enter your enrollment number"
                value={enrollmentNumber}
                onChange={(event) =>
                  setEnrollmentNumber(event.target.value)
                }
                autoComplete="username"
                required
              />
            </div>

            <div className="form-group teal-form-group">
              <label htmlFor="password">Password</label>

              <div className="password-field">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(event) =>
                    setPassword(event.target.value)
                  }
                  autoComplete="current-password"
                  required
                />

                <button
                  type="button"
                  className="show-password"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            {error && <p className="error-message">{error}</p>}

            <button
              type="submit"
              className="login-button teal-login-button"
              disabled={loading}
            >
              {loading ? "Signing in..." : "LOGIN"}
              {!loading && <span>→</span>}
            </button>
          </form>

          <div className="teal-login-footer">
            Marwadi University · Library Book Locator
          </div>
        </div>
      </div>
    </div>
  );
}

// University branding in dashboard header
function UniversityBrand() {
  return (
    <div className="university-brand">
      <img src="/marwadi-logo.png" alt="Marwadi University Logo" />

      <div>
        <h2>MARWADI UNIVERSITY</h2>
        <p>LIBRARY BOOK LOCATOR</p>
      </div>
    </div>
  );
}

// Student dashboard
function Dashboard() {
  const navigate = useNavigate();

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedBook, setSelectedBook] = useState(null);

  const student = JSON.parse(
    localStorage.getItem("libraryStudent") || "{}"
  );

  const filteredBooks = useMemo(() => {
    const search = searchTerm.toLowerCase().trim();

    if (!search) {
      return books;
    }

    return books.filter((book) => {
      return (
        book.title.toLowerCase().includes(search) ||
        book.code.toLowerCase().includes(search)
      );
    });
  }, [searchTerm]);

  const availableBooks = books.filter(
    (book) => book.available
  ).length;

  const handleLogout = () => {
    localStorage.removeItem("libraryToken");
    localStorage.removeItem("libraryStudent");
    navigate("/");
  };

  return (
    <div className="dashboard-page">
      <header className="top-header">
        <UniversityBrand />

        <div className="header-account">
          <div className="student-avatar">
            {(student.name || "S").charAt(0).toUpperCase()}
          </div>

          <div className="student-details">
            <strong>{student.name || "Student"}</strong>
            <span>{student.enrollmentNumber || ""}</span>
          </div>

          <button className="logout-button" onClick={handleLogout}>
            ↪ Logout
          </button>
        </div>
      </header>

      <main className="dashboard-main">
        <section className="welcome-banner">
          <div>
            <p>MARWADI UNIVERSITY · STUDENT PORTAL</p>
            <h1>Hello, {student.name || "Student"}!</h1>
            <span>
              What would you like to read today? Find your book and
              its library location.
            </span>
          </div>

          <div className="welcome-book-icon">▤</div>
        </section>

        <section className="find-section">
          <div className="find-heading">
            <div>
              <h2>Find Your Book</h2>
              <p>Search by book title or subject code.</p>
            </div>

            <div className="floor-pill">⌖ Ground Floor</div>
          </div>

          <div className="search-container">
            <span className="search-symbol">⌕</span>

            <input
              type="text"
              placeholder="Search for books or subjects..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />

            {searchTerm && (
              <button onClick={() => setSearchTerm("")}>
                Clear
              </button>
            )}
          </div>
        </section>

        <section className="statistics-grid">
          <div className="stat-card">
            <div className="stat-icon blue-icon">▤</div>
            <div>
              <strong>{books.length}</strong>
              <span>Total Books</span>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon green-icon">✓</div>
            <div>
              <strong>{availableBooks}</strong>
              <span>Available Books</span>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon purple-icon">▥</div>
            <div>
              <strong>1</strong>
              <span>Library Floor</span>
            </div>
          </div>
        </section>

        <section className="explore-section">
          <div className="explore-heading">
            <h2>Explore Books</h2>
            <p>Browse the library catalogue</p>
          </div>

          <div className="books-grid">
            {filteredBooks.map((book) => (
              <div className="book-card" key={book.id}>
                <div className="book-card-top">
                  <div className="book-icon">▤</div>

                  <span className="book-availability">
                    {book.available ? "Available" : "Unavailable"}
                  </span>
                </div>

                <p className="book-category">{book.code}</p>
                <h3>{book.title}</h3>

                <div className="book-location-preview">
                  <span>{book.rack}</span>
                  <span>{book.shelf}</span>
                </div>

                <button
                  className="view-location-button"
                  onClick={() => setSelectedBook(book)}
                >
                  View Book Location →
                </button>
              </div>
            ))}
          </div>

          {filteredBooks.length === 0 && (
            <div className="empty-results">
              <h3>No books found</h3>
              <p>Try another book title or subject code.</p>
            </div>
          )}
        </section>
      </main>

      {selectedBook && (
        <div
          className="modal-overlay"
          onClick={() => setSelectedBook(null)}
        >
          <div
            className="book-location-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className="modal-close"
              onClick={() => setSelectedBook(null)}
              aria-label="Close"
            >
              ×
            </button>

            <p className="modal-eyebrow">
              MARWADI UNIVERSITY LIBRARY
            </p>

            <h2>{selectedBook.title}</h2>

            <p className="modal-code">
              Subject Code: {selectedBook.code}
            </p>

            <div className="location-info">
              <div>
                <span>Floor</span>
                <strong>Ground Floor</strong>
              </div>

              <div>
                <span>Section</span>
                <strong>Academic Books</strong>
              </div>

              <div>
                <span>Rack</span>
                <strong>{selectedBook.rack}</strong>
              </div>

              <div>
                <span>Shelf</span>
                <strong>{selectedBook.shelf}</strong>
              </div>
            </div>

            <p className="location-disclaimer">
              Please confirm the rack and shelf with library staff.
            </p>

            <button
              className="close-modal-button"
              onClick={() => setSelectedBook(null)}
            >
              Close
            </button>
          </div>
        </div>
      )}

      <footer className="dashboard-footer">
        © {new Date().getFullYear()} Marwadi University · Library Book Locator
      </footer>
    </div>
  );
}

// Protect dashboard from users who are not logged in
function ProtectedDashboard() {
  const token = localStorage.getItem("libraryToken");

  if (!token) {
    return <Navigate to="/" replace />;
  }

  return <Dashboard />;
}

// Main application
function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />

        <Route
          path="/dashboard"
          element={<ProtectedDashboard />}
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
