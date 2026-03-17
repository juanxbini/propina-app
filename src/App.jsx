import { useState } from 'react'
import Layout from './components/Layout'
import CargaDiaria from './components/CargaDiaria'
import Listado from './components/Listado'
import Metricas from './components/Metricas'

export default function App() {
  const [tab, setTab] = useState('carga')
  const [editData, setEditData] = useState(null)

  const handleEdit = (propina) => {
    setEditData(propina)
    setTab('carga')
  }

  const handleEditDone = () => {
    setEditData(null)
    setTab('listado')
  }

  return (
    <Layout activeTab={tab} onTabChange={setTab}>
      {tab === 'carga' && (
        <CargaDiaria editData={editData} onEditDone={editData ? handleEditDone : null} />
      )}
      {tab === 'listado' && <Listado onEdit={handleEdit} />}
      {tab === 'metricas' && <Metricas />}
    </Layout>
  )
}
