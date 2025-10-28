// src/Pages/CadastroObra/CadastroObra.jsx
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import InputForm from '../../components/Formulario/InputForm';
import TituloH3 from '../../components/Titulos/TituloH3';
import './CadastroObra.css';
import { addObra } from '../../services/obraService'; // ✅ usa o service

function CadastroObra() {
  // Proprietário
  const [proprietarioNome, setProprietarioNome] = useState('');
  const [proprietarioEmail, setProprietarioEmail] = useState('');
  const [contatoProprietario, setContatoProprietario] = useState('');

  // Obra
  const [nomeObra, setNomeObra] = useState('');

  // Endereço
  const [cep, setCep] = useState('');
  const [rua, setRua] = useState('');
  const [numero, setNumero] = useState('');
  const [bairro, setBairro] = useState('');
  const [cidade, setCidade] = useState('');
  const [complemento, setComplemento] = useState('');
  const [erroCep, setErroCep] = useState('');

  // Cronograma
  const [dataInicio, setDataInicio] = useState('');
  const [dataFinal, setDataFinal] = useState('');
  const [prazo, setPrazo] = useState('');               // total (dias)
  const [diasPassados, setDiasPassados] = useState(''); // atual (dias)

  const [observacao, setObservacao] = useState('');
  const navigate = useNavigate();

  const cancelar = (e) => {
    e.preventDefault();
    navigate('/obras');
  };

  // util: fetch com timeout
  async function fetchWithTimeout(url, ms = 6000, options = {}) {
    const ctrl = new AbortController();
    const id = setTimeout(() => ctrl.abort(), ms);
    try {
      const res = await fetch(url, { ...options, signal: ctrl.signal });
      clearTimeout(id);
      return res;
    } catch (e) {
      clearTimeout(id);
      throw e;
    }
  }

  const seguir = (e) => {
    e.preventDefault();

    // validação essencial
    if (
      !proprietarioEmail || !nomeObra ||
      !cep || !rua || !bairro || !cidade || !numero ||
      !dataInicio || !dataFinal
    ) {
      alert('Preencha todos os campos obrigatórios antes de continuar.');
      return;
    }

    // responsável (precisa estar logado)
    const userLogado = JSON.parse(localStorage.getItem('currentUser') || 'null');
    if (!userLogado) {
      alert('É preciso estar logado para cadastrar uma obra.');
      return;
    }

    // normalizações
    const emailPropTrim = (proprietarioEmail || '').trim();
    const emailPropLower = emailPropTrim.toLowerCase();

    // tenta reconciliar proprietário existente
    const usuarios = JSON.parse(localStorage.getItem('users') || '[]');
    const proprietarioUser = usuarios.find(
      (u) => (u.email || '').toLowerCase() === emailPropLower
    );

    const isProprietario = (proprietarioUser?.funcao || '')
      .toString()
      .normalize('NFD').replace(/\p{Diacritic}/gu, '')
      .trim().toLowerCase() === 'proprietario';

    if (proprietarioUser && !isProprietario) {
      alert('Já existe um usuário com esse e-mail que NÃO é Proprietário. Ajuste o cadastro dele primeiro.');
      return;
    }

    // monta payload para salvar
    const payload = {
      nome: (nomeObra || '').trim(),

      // Proprietário
      proprietarioEmail: emailPropTrim,
      proprietarioId: isProprietario ? proprietarioUser.id : null,
      proprietarioPendente: !isProprietario,
      proprietarioNome: (proprietarioUser?.nome || proprietarioNome || '').trim(),
      contatoProprietario: (contatoProprietario || '').trim(),

      // Responsável (quem cadastrou)
      createdById: userLogado.id,
      responsavelNome: userLogado.nome,
      engenheiroId: userLogado.id,

      // Endereço
      endereco: {
        cep: (cep || '').trim(),
        rua: (rua || '').trim(),
        bairro: (bairro || '').trim(),
        cidade: (cidade || '').trim(),
        numero: (numero || '').toString().trim(),
        complemento: (complemento || '').trim(),
      },

      // Cronograma
      dataInicio,
      dataFinal,
      prazo,          // total em dias
      diasPassados,   // snapshot atual

      // Outros
      observacao: (observacao || '').trim(),
      status: 'Em Andamento',
      etapaAtual: 'Planejamento',
      progresso: 0,
      etapas: [],
    };

    // ✅ salva usando o service (gera id e retorna a obra criada)
    let nova = null;
    try {
      nova = addObra(payload);
    } catch (err) {
      console.error('Erro ao salvar obra:', err);
      alert('Não foi possível salvar a obra. Tente novamente.');
      return;
    }

    // tenta obter o ID
    let obraId = String(nova?.id ?? '');
    if (!obraId) {
      // fallback: pega o maior id salvo
      const obras = JSON.parse(localStorage.getItem('obras') || '[]');
      const max = obras.reduce((m, o) => Math.max(m, Number(o.id) || 0), 0);
      obraId = String(max);
    }

    // 👉 REDIRECIONA DIRETO PARA ETAPAS
    navigate(`/obras/${obraId}/etapas`, { replace: true });
  };

  // ----- efeitos -----

  // Auto-preencher nome do proprietário se o e-mail já existir como usuário
  useEffect(() => {
    const emailLower = (proprietarioEmail || '').trim().toLowerCase();
    if (!emailLower) {
      setProprietarioNome('');
      return;
    }
    const usuarios = JSON.parse(localStorage.getItem('users') || '[]');
    const p = usuarios.find((u) => (u.email || '').toLowerCase() === emailLower);
    setProprietarioNome(p?.nome || '');
  }, [proprietarioEmail]);

  // Calcula prazo total e dias passados
  useEffect(() => {
    if (dataInicio && dataFinal) {
      const inicio = new Date(dataInicio);
      const fim = new Date(dataFinal);
      const hoje = new Date();

      if (fim >= inicio) {
        const diffTotal = Math.ceil((fim - inicio) / (1000 * 60 * 60 * 24));
        setPrazo(String(diffTotal));

        let diffPassados = Math.floor((hoje - inicio) / (1000 * 60 * 60 * 24));
        if (diffPassados < 0) diffPassados = 0;
        if (diffPassados > diffTotal) diffPassados = diffTotal;
        setDiasPassados(String(diffPassados));
      } else {
        setPrazo('');
        setDiasPassados('');
      }
    }
  }, [dataInicio, dataFinal]);

  // CEP com fallback (ViaCEP -> BrasilAPI) e sem travar o cadastro
  useEffect(() => {
    const onlyDigits = (cep || '').replace(/\D/g, '');
    if (onlyDigits.length !== 8) {
      setRua('');
      setBairro('');
      setCidade('');
      setErroCep('');
      return;
    }

    let cancelled = false;

    const buscarEndereco = async () => {
      try {
        // 1) ViaCEP
        let res = await fetchWithTimeout(`https://viacep.com.br/ws/${onlyDigits}/json/`, 6000);
        if (!res.ok) throw new Error(`ViaCEP HTTP ${res.status}`);
        let data = await res.json();
        if (data?.erro) throw new Error('CEP não encontrado no ViaCEP');

        if (!cancelled) {
          setRua(data.logradouro || '');
          setBairro(data.bairro || '');
          setCidade(data.localidade || '');
          setErroCep('');
        }
      } catch (e1) {
        try {
          // 2) BrasilAPI
          const res2 = await fetchWithTimeout(`https://brasilapi.com.br/api/cep/v2/${onlyDigits}`, 6000);
          if (!res2.ok) throw new Error(`BrasilAPI HTTP ${res2.status}`);
          const d2 = await res2.json();

          if (!cancelled) {
            setRua(d2.street || '');
            setBairro(d2.neighborhood || '');
            setCidade(d2.city || '');
            setErroCep('');
          }
        } catch (e2) {
          if (!cancelled) {
            setErroCep('Não foi possível buscar o endereço. Preencha manualmente.');
          }
        }
      }
    };

    buscarEndereco();
    return () => { cancelled = true; };
  }, [cep]);

  return (
    <section className="container">
      <TituloH3 value="Cadastrar Nova Obra" />

      <div className="inputs-cadastro-obra pages-section-background">
        <h4>Dados do Proprietário</h4>
        <InputForm
          className="duas-colunas"
          label="E-mail do Proprietário *"
          value={proprietarioEmail}
          required
          onChange={(e) => setProprietarioEmail(e.target.value)}
        />
        <InputForm
          className="duas-colunas"
          label="Nome do Proprietário *"
          value={proprietarioNome}
          required
          onChange={(e) => setProprietarioNome(e.target.value)}
        />
        <InputForm
          className="uma-coluna"
          label="Contato do Proprietário"
          value={contatoProprietario}
          onChange={(e) => setContatoProprietario(e.target.value)}
        />

        <h4>Dados da Obra</h4>
        <InputForm
          className="tres-colunas"
          label="Nome da Obra *"
          value={nomeObra}
          required
          onChange={(e) => setNomeObra(e.target.value)}
        />
        <InputForm
          className="uma-coluna"
          label="CEP *"
          value={cep}
          maxLength={8}
          required
          onChange={(e) => setCep(e.target.value.replace(/\D/g, '').slice(0,8))}
        />
        {erroCep && <small style={{ color: '#b00', marginTop: -8 }}>{erroCep}</small>}
        <InputForm
          className="duas-colunas"
          label="Rua *"
          value={rua}
          required
          onChange={(e) => setRua(e.target.value)}
        />
        <InputForm
          className="duas-colunas"
          label="Bairro *"
          value={bairro}
          required
          onChange={(e) => setBairro(e.target.value)}
        />
        <InputForm
          className="uma-coluna"
          label="Cidade *"
          value={cidade}
          required
          onChange={(e) => setCidade(e.target.value)}
        />
        <InputForm
          className="uma-coluna"
          label="Número *"
          value={numero}
          required
          onChange={(e) => setNumero(e.target.value)}
        />
        <InputForm
          className="duas-colunas"
          label="Complemento"
          value={complemento}
          onChange={(e) => setComplemento(e.target.value)}
        />

        <h4>Cronograma</h4>
        <InputForm
          className="uma-coluna"
          label="Data Início *"
          type="date"
          value={dataInicio}
          required
          onChange={(e) => setDataInicio(e.target.value)}
        />
        <InputForm
          className="uma-coluna"
          label="Data Final *"
          type="date"
          value={dataFinal}
          required
          onChange={(e) => setDataFinal(e.target.value)}
        />
        <InputForm
          className="uma-coluna"
          label="Prazo Atual/Estimado (dias) *"
          value={diasPassados && prazo ? `${diasPassados} / ${prazo}` : ''}
          readOnly
          required
        />

        <InputForm
          className="tres-colunas text-area"
          type="textarea"
          label="Observações"
          value={observacao}
          onChange={(e) => setObservacao(e.target.value)}
        />

        <button className="botao-retangular cancelar" onClick={cancelar}>
          Cancelar
        </button>
        <div></div>
        <button className="botao-retangular seguir" onClick={seguir}>
          Continuar
        </button>
      </div>
    </section>
  );
}

export default CadastroObra;
