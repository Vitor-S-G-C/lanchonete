import { Col, Row } from "react-bootstrap";
import { StoreItem } from "../components/StoreItem";
import storeItems from "../data/items.json";

export function Lanches() {
  const lanchesArray = Object.values(storeItems).filter(item => item.category === "Lanches");

  return (
    <>
      <section className="page-hero">
        <div className="page-hero__content">
          <span className="hero-kicker">Sabores da casa</span>
          <h1 className="page-hero__title">Lanches com alma, feitos na brasa</h1>
          <p className="page-hero__text">
            Hamburgueres artesanais, pizzas caprichadas e combos que chegam quentinhos.
          </p>
          <div className="hero-stats">
            <div>
              <strong>15+</strong>
              <span>opcoes no cardapio</span>
            </div>
            <div>
              <strong>Feito na hora</strong>
              <span>ingredientes selecionados</span>
            </div>
          </div>
        </div>
        <div className="page-hero__card">
          <p className="hero-card__title">Destaque do dia</p>
          <p className="hero-card__name">Hamburguer smash</p>
          <p className="hero-card__text">Pao brioche, queijo cremoso e maionese da casa.</p>
          <span className="hero-card__badge">Peça e retire em 20 min</span>
        </div>
      </section>

      <div className="section-header">
        <div>
          <h2>Cardapio de lanches</h2>
          <p>Escolha seu favorito e monte o combo perfeito.</p>
        </div>
      </div>
      <Row md={2} xs={1} lg={3} className="g-4 menu-grid">
        {lanchesArray.map(item => (
          <Col key={item.id}>
            <StoreItem {...item} />
          </Col>
        ))}
      </Row>
    </>
  );
}
