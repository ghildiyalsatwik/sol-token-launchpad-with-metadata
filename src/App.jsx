import { TokenLaunchpad } from "./components/TokenLaunchpad"
import { ConnectionProvider, WalletProvider } from "@solana/wallet-adapter-react"
import { WalletModalProvider, WalletDisconnectButton, WalletMultiButton } from "@solana/wallet-adapter-react-ui"
import "@solana/wallet-adapter-react-ui/styles.css"
import { useState } from 'react'

function App() {

  const [created, setCreated] = useState(false)

  return (

    <ConnectionProvider endpoint={"https://api.devnet.solana.com"}>

      <WalletProvider wallets={[]} autoConnect>

        <WalletModalProvider>

          {!created && <div>
            
            <WalletMultiButton></WalletMultiButton>

            <WalletDisconnectButton></WalletDisconnectButton>
          
          </div>}

          <TokenLaunchpad created={created} setCreated={setCreated}></TokenLaunchpad>

        </WalletModalProvider>


      </WalletProvider>


    </ConnectionProvider>
      
  )
}

export default App
