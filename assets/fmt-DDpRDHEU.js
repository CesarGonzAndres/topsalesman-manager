const r=(m,i=1)=>m==null||Number.isNaN(Number(m))?"—":new Intl.NumberFormat("es-CL",{minimumFractionDigits:0,maximumFractionDigits:i}).format(Number(m));export{r as d};
