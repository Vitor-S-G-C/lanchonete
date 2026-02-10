import { Routes, Route } from "react-router-dom";
import { Container } from "react-bootstrap";
import { Lanches } from "./page/Lanches";
import { Bebidas} from "./page/Bebidas";
import { Login } from "./page/Login";
import { Navbar } from "./components/Navbar";
import { ShoppingCartProvider } from "./context/ShoppingCartContext";
import { Cadastro } from "./page/Cadastro";
import { Senha } from "./page/Senha";

function App() {
  return (  
    <ShoppingCartProvider>
      <Navbar />
      <main className="site-shell">
        <Container className="mb-5">
          <Routes>
            <Route path="/" element={<Lanches />} />
            <Route path="/Lanches" element={<Lanches />} />
            <Route path="/bebidas" element={<Bebidas />} />
            <Route path="/Login" element={<Login />} />
            <Route path="/Cadastro" element={<Cadastro />} />
            <Route path="/Senha" element={<Senha />} />
          </Routes>
        </Container>
      </main>
      <footer className="site-footer">
        <Container className="footer-grid">
          <div>
            <p className="footer-title">Brasa & Batata</p>
            <p className="footer-text">
              Lanches artesanais, pizzas no capricho e bebidas geladas.
            </p>
          </div>
          <div>
            <p className="footer-title">Horarios</p>
            <p className="footer-text">Seg a Sab: 18h - 00h</p>
            <p className="footer-text">Domingo: 18h - 23h</p>
          </div>
          <div>
            <p className="footer-title">Contato</p>
            <p className="footer-text">(11) 99999-0000</p>
            <p className="footer-text">Rua do Sabor, 120</p>
          </div>
        </Container>
      </footer>
    </ShoppingCartProvider>
  );
}

export default App;
