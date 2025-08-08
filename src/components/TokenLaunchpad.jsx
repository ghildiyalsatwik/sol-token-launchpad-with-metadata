import { useWallet, useConnection } from "@solana/wallet-adapter-react"
import { useState } from 'react'
import axios from 'axios'
import { Keypair, Transaction, SystemProgram } from '@solana/web3.js'
import { ExtensionType, getMintLen, TYPE_SIZE, LENGTH_SIZE, TOKEN_2022_PROGRAM_ID, createInitializeMetadataPointerInstruction, createInitializeMintInstruction } from "@solana/spl-token"
import { pack, createInitializeInstruction } from '@solana/spl-token-metadata'

export function TokenLaunchpad({created, setCreated}) {

    const wallet = useWallet()

    const { connection } = useConnection()

    const [name, setName] = useState("")

    const [symbol, setSymbol] = useState("")

    const [url, setUrl] = useState("")

    const [uri, setUri] = useState("")

    const [mAddress, setMAddress] = useState("")

    async function createToken() {

        const mintKeypair = Keypair.generate()

        let metadata = {name: name, symbol: symbol, image: url}

        let pinata_uri

        try {

            
            const {data} = await axios.post('http://localhost:3000/uri', metadata)

            pinata_uri = data.uri


            setUri(pinata_uri)

        } catch(err) {

            alert('Error in creating uri for metadta. Please try again')
        
            return
        }

        const mintLen = getMintLen([ExtensionType.MetadataPointer])

        metadata = {mint: mintKeypair.publicKey, name: name, symbol: symbol, uri: pinata_uri, additionalMetadata: []}

        const metadataLen = TYPE_SIZE + LENGTH_SIZE + pack(metadata).length
    
        const lamports = await connection.getMinimumBalanceForRentExemption(mintLen + metadataLen)

        const transaction = new Transaction().add(

            SystemProgram.createAccount({

                    fromPubkey: wallet.publicKey,
                    
                    newAccountPubkey: mintKeypair.publicKey,

                    space: mintLen,

                    lamports,

                    programId: TOKEN_2022_PROGRAM_ID
                
                }

            ),

            createInitializeMetadataPointerInstruction(mintKeypair.publicKey, wallet.publicKey, mintKeypair.publicKey, TOKEN_2022_PROGRAM_ID),

            createInitializeMintInstruction(mintKeypair.publicKey, 9, wallet.publicKey, null, TOKEN_2022_PROGRAM_ID),

            createInitializeInstruction({

                programId: TOKEN_2022_PROGRAM_ID,

                mint: mintKeypair.publicKey,

                metadata: mintKeypair.publicKey,

                name: name,

                symbol: symbol,

                uri: pinata_uri,

                mintAuthority: wallet.publicKey,

                updateAuthority: wallet.publicKey
            })


        )

        transaction.feePayer = wallet.publicKey

        transaction.recentBlockhash = (await connection.getLatestBlockhash()).blockhash

        transaction.partialSign(mintKeypair)

        try {

            await wallet.sendTransaction(transaction, connection)

            setCreated(true)

            setMAddress(mintKeypair.publicKey.toBase58())
        
        } catch(err) {

            alert("Transaction failed, please try again!")

            return
        }
    }

    function takeBack() {

        setCreated(false)

        setMAddress("")

        setName("")

        setSymbol("")

        setUri("")

        setUrl("")
    }

    return (

        <div>

            {!created && <div>

                <input style={{width: 300}} className="token_name" type="text" placeholder="Enter your token name here" onChange={(e) => setName(e.target.value)}></input>

                <br></br>

                <input style={{width: 300}} className="token_symbol" type="text" placeholder="Enter your token symbol here" onChange={(e) => setSymbol(e.target.value)}></input>

                <br></br>

                <input style={{width: 300}} className="image_url" type="text" placeholder="Enter your token image URL here" onChange={(e) => setUrl(e.target.value)}></input>

                <br></br>

                <button onClick={createToken} disabled={!wallet.connected || name === "" || symbol === "" || url === ""} title="Connect your wallet first and fill in the required information!">Create your token!</button>

            </div>}

            {created && <div>

                <div>Your token was created at address: {mAddress}</div>

                <div>Your off chain metadata uri is: {uri}</div>

                <button onClick={takeBack}>Create more!</button>
                
                
            </div>}

        </div>
    )

}