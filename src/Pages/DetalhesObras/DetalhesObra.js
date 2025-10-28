import React, { useMemo } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../AuthContext/AuthContext";
import "./DetalhesObras.css";
import ObraInfo from "./ObraInfo";
import ObraGrafico from "./ObraGrafico";

export default function DetalhesObra() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  // ----------------- Obras fixas (com ETAPAS) -----------------
  const obrasFixas = [
    {
      id: 1,
      nome: "Reforma da Escola Municipal",
      responsavel: "Eng. João Silva",
      status: "Em Andamento",
      prazo: "2025-07-15",
      dataFinal: "2025-05-28",
      etapas: [
        { titulo: "Fundação", status: "Concluída", dataInicio: "2025-04-20", dataLimite: "2025-04-30" },
        { titulo: "Alvenaria", status: "Em andamento", dataInicio: "2025-05-01", dataLimite: "2025-05-20" },
        { titulo: "Elétrica", aguardandoMaterial: true, dataLimite: "2025-06-05" },
        { titulo: "Pintura", dataInicio: "2025-06-25", dataLimite: "2025-07-05" },
      ],
    },
    {
      id: 2,
      nome: "Construção do Posto de Saúde",
      responsavel: "Arq. Marina Costa",
      status: "Finalizada",
      prazo: "2025-05-30",
      dataFinal: "2025-05-28",
      etapas: [
        { titulo: "Terraplanagem", status: "Concluída" },
        { titulo: "Estrutura", status: "Concluída" },
        { titulo: "Instalações", status: "Concluída" },
        { titulo: "Acabamento", status: "Concluída" },
      ],
    },
  ];
  // ------------------------------------------------------------

  const obras = JSON.parse(localStorage.getItem("obras") || "[]");
  const obrasSalvas = JSON.parse(localStorage.getItem("obrasSalvas") || "[]");

  const obraLocal = obras.find((o) => String(o.id) === String(id));
  const obraSalva = obrasSalvas.find((o) => String(o.id) === String(id));
  const obraFixa = obrasFixas.find((o) => String(o.id) === String(id));
  const obraOriginal = obraLocal || obraSalva || obraFixa || null;

  // ---------- helpers ----------
  const parseDate = (d) => (d ? new Date(d) : null);
  const isDateString = (val) => typeof val === "string" && /^\d{4}-\d{2}-\d{2}$/.test(val);
  const fmtBR = (d) =>
    typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d)
      ? new Date(d).toLocaleDateString("pt-BR")
      : d ?? "—";

  // ---------- monta objeto obra ----------
  let obra = null;
  if (obraOriginal) {
    const hojeISO = new Date().toISOString().slice(0, 10);
    const dataInicioISO =
      obraOriginal.dataInicio && isDateString(obraOriginal.dataInicio)
        ? obraOriginal.dataInicio
        : hojeISO;

    let prazoDias = Number(obraOriginal.prazo);
    if (Number.isNaN(prazoDias) && isDateString(obraOriginal.prazo)) {
      const dInicio = parseDate(dataInicioISO);
      const dPrazo = parseDate(obraOriginal.prazo);
      const diffMs = dPrazo - dInicio;
      prazoDias = Math.max(0, Math.round(diffMs / (1000 * 60 * 60 * 24)));
    } else if (Number.isNaN(prazoDias)) {
      prazoDias = 0;
    }

    const dataFinalISO =
      obraOriginal.dataFinal && isDateString(obraOriginal.dataFinal)
        ? obraOriginal.dataFinal
        : isDateString(obraOriginal.prazo)
        ? obraOriginal.prazo
        : null;

    // ====== CORREÇÃO DO ENDEREÇO ======
    // Trata tanto string quanto objeto
    let enderecoTexto = obraOriginal.endereco || obraOriginal.local || obraOriginal.enderecoText || null;
    if (enderecoTexto && typeof enderecoTexto === "object") {
      const { rua, numero, bairro, cidade, cep, complemento } = enderecoTexto;
      enderecoTexto = [
        rua && numero ? `${rua}, ${numero}` : rua || "",
        bairro,
        cidade,
        cep ? `CEP: ${cep}` : "",
        complemento ? `(${complemento})` : "",
      ]
        .filter(Boolean)
        .join(" - ");
    }

    const enderecoUrl =
      obraOriginal.enderecoUrl ||
      (enderecoTexto
        ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(enderecoTexto)}`
        : null);

    obra = {
      ...obraOriginal,
      dataInicio: dataInicioISO,
      prazo: prazoDias,
      dataFinal: dataFinalISO || obraOriginal.dataFinal || null,
      endereco: enderecoTexto || "—",
      enderecoUrl,
    };

    // Calcula duração em dias
    if (obra?.dataInicio && obra?.dataFinal) {
      const dIni = new Date(obra.dataInicio);
      const dFim = new Date(obra.dataFinal);
      const duracaoDias = Math.max(0, Math.round((dFim - dIni) / (1000 * 60 * 60 * 24)));
      obra.prazo = duracaoDias;
    }
  }

  // ======================= Usuários / nomes =======================
  const usuarios = JSON.parse(localStorage.getItem("usuarios") || "[]");
  const getUserById = (uid) => usuarios.find((u) => u.id === uid) || null;
  const getUserByEmail = (email) =>
    usuarios.find((u) => (u.email || "").toLowerCase() === (email || "").toLowerCase()) || null;

  const getFullName = (u) => {
    if (!u) return null;
    const full = `${u.nome || ""} ${u.sobrenome || ""}`.replace(/\s+/g, " ").trim();
    return full || u.nome || null;
  };

  const pickFullest = (...vals) => {
    const cand = vals.filter(Boolean).map((s) => String(s).trim());
    if (cand.length === 0) return "—";
    const withSurname = cand.filter((s) => s.includes(" "));
    if (withSurname.length) return withSurname.sort((a, b) => b.length - a.length)[0];
    return cand.sort((a, b) => b.length - a.length)[0];
  };

  const proprietarioNome = pickFullest(
    obra?.proprietarioNome,
    getFullName(getUserById(obra?.proprietarioId)),
    getFullName(getUserByEmail(obra?.proprietarioEmail)),
    obra?.proprietario
  );

  const responsavelNome = pickFullest(
    obra?.responsavelNome,
    getFullName(getUserById(obra?.createdById)),
    getFullName(getUserById(obra?.engenheiroId)),
    obra?.responsavel
  );

  const obraDisplay = obra ? { ...obra, proprietarioNome, responsavelNome } : null;
  const isEngenheiro = user?.funcao === "engenheiro" || user?.role === "engenheiro";

  // ======================= ETAPAS =======================
  const etapasDaObra = useMemo(() => {
    if (!obraDisplay) return [];
    const todasEtapas = JSON.parse(localStorage.getItem("etapas") || "[]");
    const idNum = Number(obraDisplay.id ?? id);
    const candidatas = (todasEtapas || []).filter((e) => String(e.obraId) === String(idNum));

    const normaliza = (e) => ({
      titulo: e.titulo || e.nome || "—",
      status: e.status || (e.aguardandoMaterial ? "Aguardando material" : "Pendente"),
      responsavel: e.responsavel || e.responsavelNome || "—",
      dataInicio: e.dataInicio || "—",
      dataLimite: e.dataLimite || e.dataFim || "—",
    });

    if (candidatas.length > 0) return candidatas.map(normaliza);

    const fixas = Array.isArray(obraFixa?.etapas) ? obraFixa.etapas : [];
    return fixas.map(normaliza);
  }, [id, obraDisplay, obraFixa]);

  const etapasOrdenadas = useMemo(() => {
    const toTs = (d) => (/\d{4}-\d{2}-\d{2}/.test(d) ? new Date(d).getTime() : Infinity);
    return [...etapasDaObra].sort((a, b) => {
      const ai = toTs(a.dataInicio);
      const bi = toTs(b.dataInicio);
      if (ai !== bi) return ai - bi;
      return toTs(a.dataLimite) - toTs(b.dataLimite);
    });
  }, [etapasDaObra]);

  // ======================================================
  if (!obraDisplay) {
    return (
      <div className="container">
        <h2>Obra não encontrada</h2>
        <Link to="/obras" className="link-voltar">Voltar</Link>
      </div>
    );
  }

  // ========== JSX ==========
  return (
    <div className="container">
      <ObraInfo obra={obraDisplay} />
      <ObraGrafico obra={obraDisplay} />

      {isEngenheiro && (
        <div style={{ marginTop: 16, display: "flex", gap: 12 }}>
          <button className="btn" onClick={() => navigate(`/obras/${id}/editar`)}>Editar obra</button>
          <button className="btn" onClick={() => navigate(`/obras/${id}/etapas`)}>Adicionar etapas</button>
        </div>
      )}

      <section className="etapas-container">
        <div className="etapas-header">
          <h3>Etapas da Obra</h3>
          <span className="etapas-contagem">
            {etapasOrdenadas.length} etapa{etapasOrdenadas.length === 1 ? "" : "s"}
          </span>
        </div>

        {etapasOrdenadas.length > 0 ? (
          <table className="tabela-etapas">
            <thead>
              <tr>
                <th>Etapa</th>
                <th>Status</th>
                <th>Responsável</th>
                <th>Início</th>
                <th>Limite</th>
              </tr>
            </thead>
            <tbody>
              {etapasOrdenadas.map((etapa, idx) => (
                <tr key={idx}>
                  <td>{etapa.titulo}</td>
                  <td>{etapa.status}</td>
                  <td>{etapa.responsavel}</td>
                  <td>{fmtBR(etapa.dataInicio)}</td>
                  <td>{fmtBR(etapa.dataLimite)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="etapas-vazio">Nenhuma etapa cadastrada ainda.</p>
        )}
      </section>

      <br />
      <Link to="/obras" className="link-voltar">Voltar para lista</Link>
    </div>
  );
}
