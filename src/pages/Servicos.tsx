import { Navigate } from "react-router-dom";

// Mantém o endereço antigo funcional e encaminha para o sistema atual de treinos.
const Servicos = () => <Navigate to="/treinos-individuais" replace />;

export default Servicos;
