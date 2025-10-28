// src/Pages/ObrasCadastradas/Obras.jsx
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import './Obras.css';
// Opcional: rodar backfill ao abrir a tela
// import { reconcileAll } from '../../utils/reconcile';

function Obras() {
  const [filtro, setFiltro] = useState('Todas');
  const [busca, setBusca] = useState('');
  const [obras, setObras] = useState([]);

  useEffect(() => {
    // Opcional: faz o backfill de proprietários por e-mail -> id
    // try { reconcileAll(); } catch {}

    const user = JSON.parse(localStorage.getItem('currentUser') || 'null');
    const todas = JSON.parse(localStorage.getItem('obras') || '[]');

    const funcao = (user?.funcao || '')
      .toString()
      .normalize('NFD').replace(/\p{Diacritic}/gu, '')
      .trim().toLowerCase();

    let visiveis = [];

    if (funcao === 'engenheiro') {
      // engenheiro vê SOMENTE as obras que ele criou
      visiveis = todas.filter(o => o.engenheiroId === user?.id);
    } else if (funcao === 'proprietario') {
      // proprietário vê SOMENTE as obras dele (por id; fallback por e-mail)
      const emailLower = (user?.email || '').toLowerCase();
      visiveis = todas.filter(o =>
        o.proprietarioId === user?.id ||
        (o.proprietarioEmail || '').toLowerCase() === emailLower
      );
    } else {
      visiveis = []; // outros papéis não veem nada (ou ajuste conforme sua regra)
    }

    setObras(visiveis);
  }, []);

  const calcularPrazoAtualEstimado = (dataInicioStr, prazoStr) => {
    if (!dataInicioStr || !prazoStr) return '—';
    const dataInicio = new Date(dataInicioStr);
    const prazoTotal = parseInt(prazoStr, 10);
    if (isNaN(prazoTotal)) return '—';
    const hoje = new Date();
    let diasPassados = Math.floor((hoje - dataInicio) / (1000 * 60 * 60 * 24));
    if (diasPassados < 0) diasPassados = 0;
    if (diasPassados > prazoTotal) diasPassados = prazoTotal;
    return `${diasPassados} / ${prazoTotal}`;
  };

  const obrasFiltradas = obras.filter((obra) => {
    const combinaStatus = filtro === 'Todas' || obra.status === filtro;
    const combinaBusca = (obra.nome || '').toLowerCase().includes(busca.toLowerCase());
    return combinaStatus && combinaBusca;
  });

  // detecta se user é engenheiro pra mostrar o botão de criação
  const currentUser = JSON.parse(localStorage.getItem('currentUser') || 'null');
  const isEngineer = (currentUser?.funcao || '').toLowerCase() === 'engenheiro';

  return (
    <section id='obras-section'>
      <section id='filtro-obras'>
        <nav>
          <div className='buttons-filtro'>
            <button className={filtro === 'Todas' ? 'active' : ''} onClick={() => setFiltro('Todas')}>Todas as Obras</button>
            <button className={filtro === 'Em Andamento' ? 'active' : ''} onClick={() => setFiltro('Em Andamento')}>Obras em Andamento</button>
            <button className={filtro === 'Finalizada' ? 'active' : ''} onClick={() => setFiltro('Finalizada')}>Obras Finalizadas</button>
            <button className={filtro === 'Atrasada' ? 'active' : ''} onClick={() => setFiltro('Atrasada')}>Obras Atrasadas</button>
          </div>

          <input
            className='input-buscar'
            type='text'
            placeholder='Buscar Obras...'
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
          />

          {/* Botão só para ENGENHEIRO */}
          {isEngineer && (
            <Link className='botao-retangular' to='/cadastroobra'>
              Criar Nova Obra
            </Link>
          )}
        </nav>
      </section>

      <ul id="lista-obras">
        <li className="cabecalho-tabela">
          <p className="col col-nome">Nome da obra</p>
          <p className="col col-prazo">Prazo atual/estimado</p>
          <p className="col col-final">Data final</p>
          <p className="col col-status">Status</p>
        </li>

        {obrasFiltradas.length > 0 ? (
          obrasFiltradas.map((obra) => (
            <li className="item-lista" key={obra.id}>
              <Link to={`/detalhesObra/${obra.id}`} className="col col-nome">
                {obra.nome}
              </Link>
              <p className="col col-prazo">{calcularPrazoAtualEstimado(obra.dataInicio, obra.prazo)}</p>
              <p className="col col-final">{obra.dataFinal || '—'}</p>
              <div className={`col col-status tag-status ${obra.status?.replace(/\s+/g, '-').toLowerCase() || ''}`}>
                <p>{obra.status}</p>
              </div>
            </li>
          ))
        ) : (
          <li className="item-lista">Nenhuma obra encontrada.</li>
        )}
      </ul>
    </section>
  );
}

export default Obras;
