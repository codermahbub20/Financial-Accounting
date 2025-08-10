import { Menu, Moon, Sun, LogOut, LayoutDashboard, BookOpen, Book,  FilePlus, ChevronsRightIcon, ChevronsLeftIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, Outlet, useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../../redux/hook";
import { logOut, selectCurrentUser } from "../../redux/features/auth/authSlice";
import { BiMoney } from "react-icons/bi";
import { FaMoneyBills } from "react-icons/fa6";
import { MdBalance } from "react-icons/md";
import { PiContactlessPaymentThin } from "react-icons/pi";

const MainLayout = () => {
  const [darkMode, setDarkMode] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false); // mobile
  const [isCollapsed, setIsCollapsed] = useState(false); // desktop
  const user = useAppSelector(selectCurrentUser);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  useEffect(() => {
    const theme = localStorage.getItem("theme");
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    if (theme === "dark" || (!theme && prefersDark)) {
      document.documentElement.classList.add("dark");
      setDarkMode(true);
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, []);

  const toggleDarkMode = () => {
    const isDark = !darkMode;
    setDarkMode(isDark);
    localStorage.setItem("theme", isDark ? "dark" : "light");
    document.documentElement.classList.toggle("dark", isDark);
  };

  const handleLogout = () => {
    dispatch(logOut());
    localStorage.removeItem("authToken");
    navigate("/login");
    setSidebarOpen(false);
  };

  const sidebarItems = user
    ? [
        { name: "Dashboard", href: "/", icon: <LayoutDashboard size={20} /> },
        { name: "Payment", href: "/payment", icon: <PiContactlessPaymentThin size={20} /> },
        // { name: "Payment", href: "/", icon: <PiContactlessPaymentThin size={20} /> },
        { name: "Journal", href: "/journal", icon: <BookOpen size={20} /> },
        { name: "Leadger", href: "/ledger", icon: <Book size={20} /> },
        { name: "Trial Balance", href: "/trial-balance", icon: <BiMoney size={20} /> },
        { name: "Income Statement", href: "/income-statement", icon: <FaMoneyBills size={20} /> },
        { name: "Balance Sheet", href: "/balance-sheet", icon: <MdBalance size={20} /> },
        { name: "Cashflow Statement", href: "/cashflow-statement", icon: <FilePlus size={20} /> },
      ]
    : [
        { name: "Login", href: "/login", icon: <LayoutDashboard size={20} /> },
        { name: "Signup", href: "/signup", icon: <BookOpen size={20} /> },
      ];

  return (
    <div className="flex h-screen overflow-hidden bg-gray-100 dark:bg-gray-900">
      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 z-30 h-full p-4 bg-white dark:bg-gray-800 transition-transform duration-300 ease-in-out transform md:relative md:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        } ${isCollapsed ? "w-20" : "w-64"}`}
      >
        {/* Collapse Button (Desktop Only) */}
        <div className="hidden md:flex justify-between items-center mb-6">
          {!isCollapsed && (
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">Leadger Pro</h2>
          )}
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="text-red-600  dark:text-gray-300"
          >
            {isCollapsed ? <ChevronsRightIcon /> : <ChevronsLeftIcon />}
          </button>
        </div>

        {/* Mobile Header with Close Button */}
        <div className="md:hidden flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Ladger Pro</h2>
          <button onClick={() => setSidebarOpen(false)} className="text-white text-xl">
            ❌
          </button>
        </div>

        {/* Sidebar Menu */}
        <nav className="flex flex-col space-y-2">
          {sidebarItems.map((item) => (
            <Link
              key={item.name}
              to={item.href}
              onClick={() => setSidebarOpen(false)}
              className="flex items-center gap-3 text-gray-800 dark:text-gray-100 hover:bg-gray-200 dark:hover:bg-gray-700 p-2 rounded"
            >
              {item.icon}
              {!isCollapsed && <span>{item.name}</span>}
            </Link>
          ))}

          {user && (
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 text-red-500 hover:bg-red-100 dark:hover:bg-red-900 p-2 rounded mt-4"
            >
              <LogOut size={18} />
              {!isCollapsed && <span>Logout</span>}
            </button>
          )}
        </nav>
      </aside>

      {/* Overlay (Mobile Only) */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black opacity-50 z-20 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col w-full overflow-auto">
        {/* Top Bar */}
        <header className="flex items-center justify-between p-4 bg-white dark:bg-gray-800 shadow-md">
          {!sidebarOpen && (
            <button className="md:hidden" onClick={() => setSidebarOpen(true)}>
              <Menu className="text-gray-800 dark:text-white" />
            </button>
          )}
          <h1 className="text-2xl font-semibold text-gray-800 dark:text-white">
            {user ? "Dashboard" : "Welcome"}
          </h1>
          <button onClick={toggleDarkMode} className="text-gray-800 dark:text-white">
            {darkMode ? <Sun /> : <Moon />}
          </button>
        </header>

        {/* Routes Rendered */}
        <main className="p-6 space-y-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default MainLayout;
