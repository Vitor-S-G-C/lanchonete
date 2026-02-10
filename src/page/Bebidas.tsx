import { Col, Row } from "react-bootstrap";
import { StoreItem } from "../components/StoreItem";
import storeItems from "../data/items.json";

export function Bebidas() {
  const bebidasArray = Object.values(storeItems).filter(item => item.category === "Bebidas");

  return (
    <>
      <section className="page-hero page-hero--light">
        <div className="page-hero__content">
          <span className="hero-kicker">Refresque o sabor</span>
          <h1 className="page-hero__title">Bebidas geladas para acompanhar</h1>
          <p className="page-hero__text">
            Sucos naturais, refrigerantes e opcoes leves para equilibrar o combo.
          </p>
          <div className="hero-stats">
            <div>
              <strong>6</strong>
              <span>bebidas selecionadas</span>
            </div>
            <div>
              <strong>Natural</strong>
              <span>frutas frescas todo dia</span>
            </div>
          </div>
        </div>
        <div className="page-hero__card">
          <p className="hero-card__title">Match perfeito</p>
          <p className="hero-card__name">Suco de laranja natural</p>
          <p className="hero-card__text">Feito na hora, sem conservantes.</p>
          <span className="hero-card__badge">Combo com desconto</span>
        </div>
      </section>

      <div className="section-header">
        <div>
          <h2>Bebidas e refrescos</h2>
          <p>Escolha algo leve ou adoce a experiencia.</p>
        </div>
      </div>
      <Row md={2} xs={1} lg={3} className="g-4 menu-grid">
        {bebidasArray.map(item => (
          <Col key={item.id}>
            <StoreItem {...item} />
          </Col>
        ))}
      </Row>
    </>
  );
}
