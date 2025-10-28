// // src/Pages/MinhaObra/MinhasObras.jsx
// import { useEffect, useState } from 'react';
// import { Link } from 'react-router-dom';
// import './MinhasObras.css';
// // opcional: backfill de vínculos antigos
// // import { reconcileAll } from '../../utils/reconcile';

// export default function MinhasObras() {
//   const [obras, setObras] = useState([]);
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     try {
//       // opcional: tenta reconciliar tudo quando abre a página
//       // reconcileAll();
//     } catch {}

//     const user = JSON.parse(localStorage.getItem('currentUser') || 'null');
//     const todas = JSON.parse(localStorage.getItem('obras') || '[]');

//     const funcao = (user?.funcao || '')
//       .toString()
//       .normalize('NFD').replace(/\p{Diacritic}/gu, '')
//       .trim()
//       .toLowerCase();

//     let visiveis = [];

//     if (funcao === 'proprietario') {
//       const emailLower = (user?.email || '').toLowerCase();
//       visiveis = todas.filter(
//         (o) =>
//           o.proprietarioId === user?.id ||
//           (o.proprietarioEmail || '').toLowerCase() === emailLower
//       );
//     } else if (funcao === 'engenheiro') {
//       visiveis = todas.filter((o) => o.engenheiroId === user?.id);
//     } else {
//       visiveis = [];
//     }

//     setObras(visiveis);
//     setLoading(false);
//   }, []);

//   if (loading) return null;

//   return (
//     <section className="minhas-obras">
//       <h2>Minhas Obras</h2>

//       {obras.length === 0 ? (
//         <div className="vazio">
//           <p>Você ainda não tem obras vinculadas ao seu usuário.</p>
//           <p>Peça ao engenheiro para te adicionar à obra.</p>
//         </div>
//       ) : (
//         <ul className="lista">
//           <li className="cabecalho">
//             <span>Nome</span>
//             <span>Status</span>
//             <span>Data final</span>
//           </li>
//           {obras.map((o) => (
//             <li key={o.id} className="linha">
//               <Link to={`/detalhesObra/${o.id}`}>{o.nome}</Link>
//               <span>{o.status || '—'}</span>
//               <span>{o.dataFinal || '—'}</span>
//             </li>
//           ))}
//         </ul>
//       )}
//     </section>
//   );
// }
