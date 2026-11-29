// Demonstration only. Not a billing or accounting engine. All money inputs use BRL cents.
export type Kind='physical'|'service'|'recurring';
export type CostItem={id:string;name:string;amount:number};
export type Unit='piece'|'order'|'hour'|'contract'|'device'|'seat'|'custom';
export const units:Record<Unit,string>={piece:'Peça',order:'Ordem / serviço',hour:'Hora',contract:'Contrato',device:'Dispositivo',seat:'Assento',custom:'Unidade personalizada'};
export type Offer={unit?:Unit;costItems?:CostItem[];id:string;name:string;kind:Kind;price:number;quantity:number;unitCost:number;cycleMonths:1|3|12;discountBps:number};
export type Profile='hybrid'|'physical'|'service'|'recurring'|'custom';
export type Assumptions={fixed:number;taxBps:number;gatewayBps:number;gatewayFixed:number;transactions:number};
export type Scenario={name:string;offers:Offer[];assumptions:Assumptions};
export const kinds:Record<Kind,string>={physical:'Produto físico',service:'Serviço avulso',recurring:'Recorrência'};
export const profiles:Record<Profile,string>={hybrid:'Híbrido · Domusys',physical:'Comércio de produtos',service:'Prestação de serviços',recurring:'Assinaturas / SaaS',custom:'Personalizado'};
const row=(id:string,name:string,kind:Kind,price:number,quantity:number,unitCost:number,cycleMonths:1|3|12=1):Offer=>({id,name,kind,price,quantity,unitCost,cycleMonths,discountBps:0,unit:kind==='physical'?'piece':kind==='service'?'order':'contract'});
const baseOffers=[row('cam','Câmera de segurança','physical',45000,30,26000),row('install','Instalação de câmeras','service',30000,20,15000),row('cloud','Cloud de gravação','recurring',4900,100,1200),row('maintenance','Manutenção mensal','recurring',9900,40,3500)];
export function makeScenario(profile:Profile):Scenario{
 let offers:Offer[];
 if(profile==='hybrid')offers=baseOffers.map(o=>({...o}));
 else if(profile==='physical')offers=[row('p1','Produto A','physical',12000,100,6500),row('p2','Produto B','physical',25000,40,14000)];
 else if(profile==='service')offers=[row('s1','Serviço padrão','service',35000,30,15000),row('s2','Consultoria','service',90000,5,30000)];
 else if(profile==='recurring')offers=[row('r1','Free','recurring',0,150,300),row('r2','Professional','recurring',4900,200,800),row('r3','Business anual','recurring',118800,100,9600,12)];
 else offers=[];
 return {name:profiles[profile],offers,assumptions:{fixed:100000,taxBps:600,gatewayBps:400,gatewayFixed:50,transactions:100}};
}
const nonnegative=(x:number)=>Number.isSafeInteger(x)&&x>=0;
function safeMoney(x:number){if(!Number.isSafeInteger(x)||x<0)throw Error('Valor fora do intervalo suportado');return x}
// Integer rational arithmetic: half-up rounding per offer, no floating-point money multiplication.
function roundedRatio(n:bigint,d:bigint){const v=(n+d/2n)/d;if(v>BigInt(Number.MAX_SAFE_INTEGER))throw Error('Valor fora do intervalo suportado');return Number(v)}
export function calculate(s:Scenario){
 const a=s.assumptions;
 if(!Object.values(a).every(nonnegative)||a.taxBps>10000||a.gatewayBps>10000)throw Error('Premissas inválidas');
 let physical=0,service=0,mrr=0,direct=0,subscriptions=0,physicalUnits=0,jobs=0;
 const ids=new Set<string>();
 const lines=s.offers.map(o=>{
  if(ids.has(o.id)||!o.name.trim()||!Object.hasOwn(kinds,o.kind)||![o.price,o.quantity,o.unitCost,o.discountBps].every(nonnegative)||o.discountBps>10000||![1,3,12].includes(o.cycleMonths))throw Error('Oferta inválida');
  ids.add(o.id);
  const cycle=o.kind==='recurring'?o.cycleMonths:1;
  const revenue=roundedRatio(BigInt(o.price)*BigInt(o.quantity)*BigInt(10000-o.discountBps),10000n*BigInt(cycle));
  // Unit cost is per unit sold or per active subscription per MONTH (including annual subscriptions).
  if(o.unit!==undefined&&!Object.hasOwn(units,o.unit))throw Error('Unidade inválida');
  const costIds=new Set<string>();
  const unitCostTotal=(o.costItems??[]).reduce((sum,c)=>{if(!c.name.trim()||!c.id||costIds.has(c.id)||!nonnegative(c.amount))throw Error('Componente de custo inválido');costIds.add(c.id);return safeMoney(sum+c.amount)},o.unitCost);
  const cost=roundedRatio(BigInt(unitCostTotal)*BigInt(o.quantity),1n);
  direct=safeMoney(direct+cost);
  if(o.kind==='physical'){physical=safeMoney(physical+revenue);physicalUnits=safeMoney(physicalUnits+o.quantity)}
  else if(o.kind==='service'){service=safeMoney(service+revenue);jobs=safeMoney(jobs+o.quantity)}
  else{mrr=safeMoney(mrr+revenue);if(o.price>0&&o.discountBps<10000)subscriptions=safeMoney(subscriptions+o.quantity)}
  return {...o,unitCostTotal,revenue,cost,contribution:revenue-cost};
 });
 const total=safeMoney(physical+service+mrr);
 const tax=roundedRatio(BigInt(total)*BigInt(a.taxBps),10000n);
 const gateway=safeMoney(roundedRatio(BigInt(total)*BigInt(a.gatewayBps),10000n)+roundedRatio(BigInt(a.gatewayFixed)*BigInt(a.transactions),1n));
 const expenses=safeMoney(direct+a.fixed+tax+gateway);
 return {lines,physical,service,mrr,arr:safeMoney(mrr*12),total,direct,tax,gateway,expenses,result:total-expenses,margin:total?100*(total-expenses)/total:null,subscriptions,units:physicalUnits,jobs};
}
export function scaledScenario(s:Scenario,name:string,volumePercent:number):Scenario{
 if(!nonnegative(volumePercent)||volumePercent>1000)throw Error('Escala inválida');
 return {...s,name,offers:s.offers.map(o=>({...o,quantity:Math.round(o.quantity*volumePercent/100)})),assumptions:{...s.assumptions,transactions:Math.round(s.assumptions.transactions*volumePercent/100)}};
}
export const brl=(cents:number)=>new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(cents/100);

export type ProjectionAssumptions={months:number;newContractsBps:number;churnBps:number;oneOffGrowthBps:number};
export function projectMonths(s:Scenario,p:ProjectionAssumptions){
 if(!Number.isInteger(p.months)||p.months<1||p.months>36||![p.newContractsBps,p.churnBps,p.oneOffGrowthBps].every(nonnegative)||p.newContractsBps>10000||p.churnBps>10000||p.oneOffGrowthBps>10000)throw Error('Premissas de projeção inválidas');
 let current:Scenario={...s,offers:s.offers.map(o=>({...o}))};
 const months=[];let cumulativeRevenue=0,cumulativeResult=0;
 for(let month=1;month<=p.months;month++){
  if(month>1){
   current={...current,offers:current.offers.map(o=>{
    const quantity=o.kind==='recurring'?safeMoney(o.quantity-roundedRatio(BigInt(o.quantity)*BigInt(p.churnBps),10000n)+roundedRatio(BigInt(o.quantity)*BigInt(p.newContractsBps),10000n)):safeMoney(o.quantity+roundedRatio(BigInt(o.quantity)*BigInt(p.oneOffGrowthBps),10000n));
    return {...o,quantity};
   })};
  }
  const result=calculate(current);
  cumulativeRevenue=safeMoney(cumulativeRevenue+result.total);
  cumulativeResult+=result.result;if(!Number.isSafeInteger(cumulativeResult))throw Error('Resultado acumulado fora do intervalo');
  months.push({month,total:result.total,mrr:result.mrr,arr:result.arr,expenses:result.expenses,result:result.result,subscriptions:result.subscriptions,cumulativeRevenue,cumulativeResult});
 }
 return months;
}
