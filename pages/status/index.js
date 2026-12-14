import useSWR from "swr";

const API_KEY = "api/v1/status";

async function fetchAPI(key) {
  const response = await fetch(key);
  const responseBody = await response.json();
  return responseBody;
}
export default function StatusPage() {
  // const response = useSWR(API_KEY, fetchAPI, {
  //   refreshInterval: 2000,
  //   // deduppingInterval: 1000, // Prevents duplicate requests, default is 2s
  // });
  return (
    <>
      <h1>Banco de dados</h1>
      <UpdatedAt />
      <DataBaseStatus />
    </>
  );
}

function UpdatedAt() {
  const { isLoading, data } = useSWR(API_KEY, fetchAPI, {
    refreshInterval: 2000,
  });
  let updatedAtText = "Carregando...";
  if (!isLoading && data) {
    updatedAtText = new Date(data.updated_at).toLocaleString("pt-BR");
  }
  return <h2>Última atualização: {updatedAtText}</h2>;
}

function DataBaseStatus() {
  const { isLoading, data } = useSWR(API_KEY, fetchAPI);

  const database = data?.dependencies?.database || {};

  return (
    <>
      {isLoading && <div>Carregando...</div>}
      {!isLoading && data && (
        <>
          <div>Conexões Disponíveis: {database.max_connections}</div>
          <div>Conexões Abertas: {database.opened_connections}</div>
          <div>Versão do PostgreSQL: {database.version}</div>
        </>
      )}
    </>
  );
}
