import { useMemo, useState } from "react";
import {
  Plus, Search, Trash2, Edit3, Download, BarChart3, FileText,
  DollarSign, Table, Users, Boxes, ClipboardList, CalendarDays,
  Filter, Building2, CheckCircle2, AlertCircle, Printer
} from "lucide-react";

const initialItems = [
  {
    id: 1,
    title: "Compra de papel A4",
    type: "Despesa",
    category: "Material de escritório",
    value: 42.9,
    date: "2026-05-12",
    status: "Pago",
    responsible: "Administrativo",
    notes: "Pacote com 500 folhas",
  },
  {
    id: 2,
    title: "Serviço de digitação",
    type: "Receita",
    category: "Serviço prestado",
    value: 150,
    date: "2026-05-12",
    status: "Recebido",
    responsible: "Atendimento",
    notes: "Cliente presencial",
  },
  {
    id: 3,
    title: "Conta de internet",
    type: "Despesa",
    category: "Fixos mensais",
    value: 119.9,
    date: "2026-05-15",
    status: "Pendente",
    responsible: "Financeiro",
    notes: "Vencimento mensal",
  },
];

const modules = [
  { name: "Financeiro", description: "Receitas, despesas e saldo", icon: DollarSign },
  { name: "Clientes", description: "Cadastro e acompanhamento", icon: Users },
  { name: "Estoque", description: "Produtos, entradas e saídas", icon: Boxes },
  { name: "Tarefas", description: "Demandas internas e prazos", icon: ClipboardList },
];

function money(value) {
  return value.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

function statusClass(status) {
  if (status === "Pago" || status === "Recebido") return "status status-ok";
  if (status === "Atrasado") return "status status-red";
  if (status === "Cancelado") return "status status-muted";
  return "status status-warn";
}

export default function App() {
  const [items, setItems] = useState(initialItems);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("Todos");
  const [form, setForm] = useState({
    title: "",
    type: "Despesa",
    category: "Geral",
    value: "",
    date: new Date().toISOString().slice(0, 10),
    status: "Pendente",
    responsible: "",
    notes: "",
  });

  const filtered = useMemo(() => {
    return items.filter((item) => {
      const text = `${item.title} ${item.type} ${item.category} ${item.status} ${item.responsible} ${item.notes}`.toLowerCase();
      const matchesSearch = text.includes(search.toLowerCase());
      const matchesType = filterType === "Todos" || item.type === filterType;
      return matchesSearch && matchesType;
    });
  }, [items, search, filterType]);

  const totals = useMemo(() => {
    const receita = items.filter((item) => item.type === "Receita").reduce((sum, item) => sum + item.value, 0);
    const despesa = items.filter((item) => item.type === "Despesa").reduce((sum, item) => sum + item.value, 0);
    const pendentes = items.filter((item) => item.status === "Pendente" || item.status === "Atrasado").length;
    return { receita, despesa, saldo: receita - despesa, pendentes };
  }, [items]);

  function addItem() {
    if (!form.title.trim() || !form.value) {
      alert("Preencha a descrição e o valor.");
      return;
    }

    const parsedValue = Number(String(form.value).replace(",", "."));

    if (Number.isNaN(parsedValue)) {
      alert("Digite um valor válido.");
      return;
    }

    const newItem = {
      id: Date.now(),
      ...form,
      value: parsedValue,
    };

    setItems([newItem, ...items]);
    setForm({
      title: "",
      type: "Despesa",
      category: "Geral",
      value: "",
      date: new Date().toISOString().slice(0, 10),
      status: "Pendente",
      responsible: "",
      notes: "",
    });
  }

  function deleteItem(id) {
    setItems(items.filter((item) => item.id !== id));
  }

  function exportCsv() {
    const header = "Título,Tipo,Categoria,Valor,Data,Status,Responsável,Observações\n";
    const rows = items
      .map((item) =>
        [item.title, item.type, item.category, item.value, item.date, item.status, item.responsible, item.notes]
          .map((field) => `"${String(field).replaceAll('"', '""')}"`)
          .join(",")
      )
      .join("\n");

    const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "relatorio-escritorio-facil.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  function printReport() {
    window.print();
  }

  return (
    <div className="app-bg">
      <div className="shell">
        <header className="header">
          <div className="header-top">
            <div className="brand">
              <div className="logo"><Building2 size={28} /></div>
              <div>
                <h1>Escritório Fácil</h1>
                <p>Gestão administrativa profissional</p>
              </div>
            </div>
            <span className="badge">PRO</span>
          </div>

          <div className="summary-card">
            <p>Saldo geral</p>
            <h2 className={totals.saldo >= 0 ? "green" : "red"}>{money(totals.saldo)}</h2>
            <p>Resumo atualizado com base nos registros cadastrados.</p>
          </div>
        </header>

        <main className="main">
          <section className="cards">
            <div className="stat-card">
              <CheckCircle2 size={20} className="green" />
              <p>Receitas</p>
              <strong className="green">{money(totals.receita)}</strong>
            </div>

            <div className="stat-card">
              <AlertCircle size={20} className="red" />
              <p>Despesas</p>
              <strong className="red">{money(totals.despesa)}</strong>
            </div>

            <div className="stat-card">
              <CalendarDays size={20} className="blue" />
              <p>Pendências</p>
              <strong>{totals.pendentes}</strong>
            </div>

            <div className="stat-card">
              <FileText size={20} />
              <p>Registros</p>
              <strong>{items.length}</strong>
            </div>
          </section>

          <section>
            <div className="section-title">
              <h2>Módulos administrativos</h2>
              <span className="small">4 áreas</span>
            </div>

            <div className="modules">
              {modules.map((module) => {
                const Icon = module.icon;
                return (
                  <button key={module.name} className="module-card">
                    <Icon size={23} />
                    <h3>{module.name}</h3>
                    <p>{module.description}</p>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="panel">
            <div className="panel-head">
              <Plus size={22} />
              <div>
                <h2>Novo lançamento</h2>
                <p>Registre movimentações do escritório.</p>
              </div>
            </div>

            <div className="form-grid">
              <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Descrição do lançamento" />

              <div className="form-grid two">
                <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value, status: e.target.value === "Receita" ? "Recebido" : "Pendente" })}>
                  <option>Despesa</option>
                  <option>Receita</option>
                </select>
                <input value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} placeholder="Valor R$" inputMode="decimal" />
              </div>

              <div className="form-grid two">
                <input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="Categoria" />
                <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
              </div>

              <div className="form-grid two">
                <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                  <option>Pendente</option>
                  <option>Pago</option>
                  <option>Recebido</option>
                  <option>Atrasado</option>
                  <option>Cancelado</option>
                </select>
                <input value={form.responsible} onChange={(e) => setForm({ ...form, responsible: e.target.value })} placeholder="Responsável" />
              </div>

              <textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Observações internas" />

              <button onClick={addItem} className="primary">Salvar lançamento</button>
            </div>
          </section>

          <section className="panel">
            <div className="panel-head">
              <Table size={22} />
              <div>
                <h2>Planilha profissional</h2>
                <p>Visualização rápida dos lançamentos.</p>
              </div>
            </div>

            <div className="table-actions">
              <div className="search-wrap">
                <Search size={16} />
                <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar..." />
              </div>

              <select value={filterType} onChange={(e) => setFilterType(e.target.value)}>
                <option>Todos</option>
                <option>Receita</option>
                <option>Despesa</option>
              </select>
            </div>

            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Descrição</th>
                    <th>Tipo</th>
                    <th>Categoria</th>
                    <th>Valor</th>
                    <th>Data</th>
                    <th>Status</th>
                    <th>Responsável</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((item) => (
                    <tr key={item.id}>
                      <td><strong>{item.title}</strong></td>
                      <td>{item.type}</td>
                      <td>{item.category}</td>
                      <td><strong>{money(item.value)}</strong></td>
                      <td>{item.date}</td>
                      <td><span className={statusClass(item.status)}>{item.status}</span></td>
                      <td>{item.responsible || "Não informado"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="action-row">
              <button onClick={exportCsv} className="primary"><Download size={16} /> Exportar CSV</button>
              <button onClick={printReport} className="secondary"><Printer size={16} /> Relatório</button>
            </div>
          </section>

          <section>
            <div className="section-title">
              <h2>Últimos registros</h2>
              <Filter size={18} />
            </div>

            <div className="records">
              {filtered.map((item) => (
                <div key={item.id} className="record-card">
                  <div className="record-top">
                    <div>
                      <h3>{item.title}</h3>
                      <p>{item.category} • {item.date}</p>
                      <p>Responsável: {item.responsible || "Não informado"}</p>
                    </div>

                    <strong className={item.type === "Receita" ? "green" : "red"}>
                      {item.type === "Receita" ? "+" : "-"}{money(item.value)}
                    </strong>
                  </div>

                  <div className="record-top" style={{ marginTop: 14 }}>
                    <span className={statusClass(item.status)}>{item.status}</span>
                    <div className="icon-btns">
                      <button className="icon-btn"><Edit3 size={15} /></button>
                      <button onClick={() => deleteItem(item.id)} className="icon-btn delete"><Trash2 size={15} /></button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
