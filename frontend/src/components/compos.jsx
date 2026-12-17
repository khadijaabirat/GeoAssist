import { useEffect, useState } from "react"
import api from "../api/client";

function Intervention(){
    const [Interventions,setInerventions]=useState(null);
    useEffect(()=>{
        const interventions= api.get('/intervetions');
setInerventions(interventions);
    },[])
    return(<> {Interventions.map((e)=>{
<p>{e.titre}</p>
    })}</>)
}
  