import { useState } from 'react'
import './App.css'
import DeephavenTable from './components/DeephavenTable'

function App() {
  const [serverUrl, setServerUrl] = useState('http://montunoblenumbat2404:10000')
  const [tableName, setTableName] = useState('source')
  const [showTable, setShowTable] = useState(false)

  return (
    <div style={{ padding: '20px' }}>
      <h1>DeepHaven IrisGrid Table Viewer</h1>

      <div style={{ marginBottom: '20px' }}>
        <div style={{ marginBottom: '10px' }}>
          <label>
            Server URL:
            <input
              type="text"
              value={serverUrl}
              onChange={(e) => setServerUrl(e.target.value)}
              style={{ marginLeft: '10px', padding: '5px', width: '300px' }}
            />
          </label>
        </div>

        <div style={{ marginBottom: '10px' }}>
          <label>
            Table Name:
            <input
              type="text"
              value={tableName}
              onChange={(e) => setTableName(e.target.value)}
              style={{ marginLeft: '10px', padding: '5px', width: '300px' }}
            />
          </label>
        </div>

        <button
          onClick={() => setShowTable(true)}
          style={{ padding: '10px 20px', cursor: 'pointer' }}
        >
          Load Table
        </button>
      </div>

      {showTable && (
        <DeephavenTable serverUrl={serverUrl} tableName={tableName} />
      )}
    </div>
  )
}

export default App
