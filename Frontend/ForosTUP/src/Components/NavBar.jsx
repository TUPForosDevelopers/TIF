import {
  Navbar,
  Container,
  Nav,
  Button,
  Dropdown,
  DropdownButton,
  ButtonGroup,
  DropdownHeader,
} from "react-bootstrap";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import "./NavBar.css";

const NavBar = ({ salvia = false }) => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const authPage = salvia && ["/login", "/register"].includes(pathname.replace(/\/$/, ""));
  const inForum = salvia && /^\/(forum|post)\//.test(pathname);

  const { user, isAuthenticated, logout, isAdmin, isSysAdmin } = useAuth();

  const userColor = isSysAdmin ? "warning" : (isAdmin ? "light" : "info");

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <Navbar expand="lg" className="app-navbar">
      <Container fluid className="app-navbar-container">
        <Navbar.Brand as={Link} to="/main" className="app-navbar-brand">
          {salvia ? <><span className="salvia-mark" aria-hidden="true" />ForosTUP</> : "GRAN FORO TUP"}
        </Navbar.Brand>

        <Navbar.Toggle
          aria-controls="basic-navbar-nav"
          className="app-navbar-toggle"
        />

        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="app-navbar-links">
            <Nav.Link as={salvia ? NavLink : Link} to="/foros" className={inForum ? "app-navbar-link active" : "app-navbar-link"}>
              Foros
            </Nav.Link>

            {isAuthenticated && isAdmin && (
              <Nav.Link as={Link} to="/bans" className="app-navbar-link">
                Baneos
              </Nav.Link>
            )}
          </Nav>

          <Nav className="app-navbar-user ms-auto">
            {isAuthenticated ? (
              <>
                <ButtonGroup size="sm ms-auto">
                  {!salvia && <Button disabled variant={userColor}>{user.role}</Button>}
                  <DropdownButton
                    as={ButtonGroup}
                    popperConfig={salvia ? undefined : { strategy: 'fixed' }}
                    align="end"
                    drop="down"
                    variant="success"
                    className="app-navbar-username app-navbar-dropdown bg-nested-dropdown"
                    title={salvia ? <>
                      <span className="salvia-avatar" aria-hidden="true">
                        {user?.name?.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase() || "U"}
                      </span>
                      {user?.name || "Usuario"}
                    </> : user?.name || "Usuario"}
                  >
                    <DropdownHeader>Opciones de usuario</DropdownHeader>
                    <Dropdown.Item as={Link} to="/user/edit">
                      Editar mi informacion
                    </Dropdown.Item>
                    <Dropdown.Item as={Link} to="/guardados">
                      Guardados
                    </Dropdown.Item>

                    <Dropdown.Item onClick={handleLogout}>
                      Cerrar sesión
                    </Dropdown.Item>
                  </DropdownButton></ButtonGroup>
              </>
            ) : !authPage && (
              <>
                <Nav.Link as={Link} to="/login" className="app-navbar-link">
                  Iniciar sesión
                </Nav.Link>

                <Nav.Link as={Link} to="/register" className="app-navbar-link">
                  Registrarse
                </Nav.Link>
              </>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};

export default NavBar;
