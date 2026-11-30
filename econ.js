/* Economics formula calculators - shared library. No dependencies, works offline. */
(function(){
"use strict";
function Err(m){this.message=m;}
function pct(x,d){if(d===undefined)d=2;return (100*x).toFixed(d)+" %";}
function num(x,d){if(d===undefined)d=4;if(x===null||x===undefined||isNaN(x))return "undefined";if(!isFinite(x))return "infinite";return x.toFixed(d);}
function money(x,d){if(d===undefined)d=2;return x.toLocaleString("en-US",{minimumFractionDigits:d,maximumFractionDigits:d});}
function pos(v){for(var i=1;i<arguments.length;i++)if(!(v[arguments[i]]>0))throw new Err("'"+arguments[i]+"' must be greater than zero.");}
function nonneg(v){for(var i=1;i<arguments.length;i++)if(v[arguments[i]]<0)throw new Err("'"+arguments[i]+"' cannot be negative.");}
function int_(v){for(var i=1;i<arguments.length;i++)if(v[arguments[i]]!==Math.floor(v[arguments[i]]))throw new Err("'"+arguments[i]+"' must be a whole number.");}
function parseList(t,what){var out=[];t.replace(/[;\n ]/g,",").split(",").forEach(function(p){p=p.trim();if(!p)return;var x=Number(p);if(isNaN(x))throw new Err("Could not read '"+p+"' in the list of "+what+".");out.push(x);});return out;}
function eq(v){var a=v.a,b=v.b,c=v.c,d=v.d;if(b<=0||d<=0)throw new Err("b (demand slope) and d (supply slope) must be greater than zero.");
  var p=(a-c)/(b+d),q=a-b*p;if(p<=0||q<=0)throw new Err("These curves give no positive equilibrium price and quantity.");return [p,q];}
function irr(cfs){function f(r){var s=0;cfs.forEach(function(c,i){s+=c/Math.pow(1+r,i);});return s;}
  var lo=-0.99,hi=10;if(f(lo)*f(hi)>0)return null;for(var i=0;i<200;i++){var m=(lo+hi)/2;if(f(lo)*f(m)<=0)hi=m;else lo=m;}return (lo+hi)/2;}
function pmt(P,r,n){return r===0?P/n:P*r/(1-Math.pow(1+r,-n));}

var C={};
C.equilibrium=function(v){var e=eq(v),p=e[0],q=e[1],a=v.a,b=v.b,c=v.c,d=v.d,tp=v.test_price;
  var out=[["Equilibrium price P* = (a - c) / (b + d)",num(p,3)],["Equilibrium quantity Q* = a - bP*",num(q,3)],["Consumer surplus = 1/2 (a/b - P*) Q*",num(0.5*(a/b-p)*q,2)],["Producer surplus = 1/2 (P* + c/d) Q*",num(0.5*(p+c/d)*q,2)],""];
  if(tp>0){var qd=Math.max(a-b*tp,0),qs=Math.max(c+d*tp,0);out.push(["At the price "+num(tp,2)+": quantity demanded",num(qd,2)],["   quantity supplied",num(qs,2)]);
    out.push(["   result",qs>qd?"SURPLUS of "+num(qs-qd,2)+" units: price pushed down":qd>qs?"SHORTAGE of "+num(qd-qs,2)+" units: price pushed up":"market clears"]);}
  return out;};
C.elasticity=function(v){pos(v,"p1","q1","p2","q2");if(v.p1===v.p2)throw new Err("The two prices must differ.");
  var dq=(v.q2-v.q1)/((v.q1+v.q2)/2),dp=(v.p2-v.p1)/((v.p1+v.p2)/2),e=dq/dp,ae=Math.abs(e),r1=v.p1*v.q1,r2=v.p2*v.q2;
  return [["% change in quantity (midpoint)",pct(dq)],["% change in price (midpoint)",pct(dp)],["Elasticity E",num(e,3)],["Demand is",ae>1?"elastic (|E| > 1)":ae<1?"inelastic (|E| < 1)":"unit elastic"],"",
   ["Revenue before = P x Q",money(r1)],["Revenue after",money(r2)],["Revenue change",money(r2-r1)+" ("+(r2>r1?"rises":r2<r1?"falls":"unchanged")+")"]];};
C.surplus=function(v){var e=eq(v),p=e[0],q=e[1],a=v.a,b=v.b,c=v.c,d=v.d,t=v.tax;nonneg(v,"tax");
  var pb=(a-c+d*t)/(b+d),qt=a-b*pb;if(qt<0)throw new Err("The tax is so high that nothing is traded.");var ps=pb-t;
  return [["Equilibrium without tax: P*, Q*",num(p,2)+", "+num(q,2)],["Consumer surplus",num(0.5*(a/b-p)*q,2)],["Producer surplus",num(0.5*(p+c/d)*q,2)],"",
   ["Price buyers pay with the tax",num(pb,2)],["Price sellers receive",num(ps,2)],["Quantity traded with the tax",num(qt,2)],["Tax revenue = tax x quantity",num(t*qt,2)],
   ["Consumer surplus after tax",num(0.5*(a/b-pb)*qt,2)],["Producer surplus after tax",num(0.5*(ps+c/d)*qt,2)],["Deadweight loss = 1/2 x tax x (Q* - Q_tax)",num(0.5*t*(q-qt),2)]];};
C.mrmc=function(v){var al=v.alpha,be=v.beta,f=v.fixed,mc=v.mc;pos(v,"beta");nonneg(v,"fixed","mc");
  if(al<=mc)throw new Err("The highest price buyers would pay (intercept) must exceed marginal cost, or nothing is worth producing.");
  var q=(al-mc)/(2*be),p=al-be*q;function pr(x){return (al-be*x)*x-f-mc*x;}
  return [["Demand: P = intercept - slope x Q","P = "+num(al,2)+" - "+num(be,3)+" Q"],["Marginal revenue","MR = "+num(al,2)+" - "+num(2*be,3)+" Q"],["Profit-maximising quantity (MR = MC)",num(q,3)],["Price",num(p,3)],
   ["Total revenue",money(p*q)],["Total cost = fixed + MC x Q",money(f+mc*q)],["Maximum profit",money(pr(q))],["Profit one unit below / above",money(pr(q-1))+" / "+money(pr(q+1))]];};
C.costs=function(v){var F=v.fixed,b=v.b,c=v.c,q=v.q;nonneg(v,"fixed","b");pos(v,"q","c");var tc=F+b*q+c*q*q,mc=b+2*c*q,atc=tc/q;
  var out=[["Total cost TC = F + bQ + cQ^2",money(tc)],["Average total cost ATC = TC / Q",num(atc,3)],["   fixed part (AFC)",num(F/q,3)],["   variable part (AVC)",num((b*q+c*q*q)/q,3)],["Marginal cost MC = b + 2cQ",num(mc,3)],
   ["ATC is",mc<atc?"falling (MC below ATC)":mc>atc?"rising (MC above ATC)":"at its minimum"]];
  if(F>0)out.push("",["Cheapest scale: Q = sqrt(F / c)",num(Math.sqrt(F/c),2)],["Minimum ATC = b + 2 sqrt(F c)",num(b+2*Math.sqrt(F*c),3)]);return out;};
C.cobb=function(v){var A=v.A,al=v.alpha,K=v.K,L=v.L;pos(v,"A","K","L");if(!(al>0&&al<1))throw new Err("alpha must be between 0 and 1.");
  function y(k,l){return A*Math.pow(k,al)*Math.pow(l,1-al);}var y0=y(K,L);
  return [["Output Y = A K^a L^(1-a)",num(y0,2)],["Marginal product of capital = a Y / K",num(al*y0/K,4)],["Marginal product of labour = (1 - a) Y / L",num((1-al)*y0/L,4)],["Labour's share of output (1 - a)",pct(1-al,1)],"",
   ["Output if K and L both double",num(y(2*K,2*L),2)+"  (x "+num(y(2*K,2*L)/y0,3)+")"],["Output if only L doubles",num(y(K,2*L),2)+"  (+"+pct(y(K,2*L)/y0-1,1)+")"],["Output if only K doubles",num(y(2*K,L),2)+"  (+"+pct(y(2*K,L)/y0-1,1)+")"]];};
C.hhi=function(v){var s=parseList(v.shares,"market shares");if(s.length<1||s.some(function(x){return x<0;}))throw new Err("Enter the market shares in percent, separated by commas.");
  var tot=s.reduce(function(a,b){return a+b;},0);if(Math.abs(tot-100)>1)throw new Err("The shares add up to "+num(tot,1)+", not 100. Please check them.");
  var h=s.reduce(function(a,x){return a+x*x;},0);
  var out=[["Number of firms",""+s.length],["HHI = sum of squared shares",num(h,0)],["Compared with the 1,800 'highly concentrated' line (US 2023 guidelines)",h>1800?"above":"below"]];
  var m=v.merge.trim();if(m){var p=m.replace(/;/g,",").split(",").map(function(x){return parseInt(x,10)-1;});
    if(p.length!==2||isNaN(p[0])||isNaN(p[1])||p[0]===p[1]||p[0]<0||p[1]<0||p[0]>=s.length||p[1]>=s.length)throw new Err("Merger: give two different firm numbers, e.g. 3, 4 (firm 1 is the first share in the list).");
    var d=2*s[p[0]]*s[p[1]];out.push("",["Merger of firms "+(p[0]+1)+" and "+(p[1]+1)+": change = 2 x s_A x s_B",num(d,0)],["HHI after the merger",num(h+d,0)],["Presumed harmful (HHI > 1,800 and change > 100)?",(h+d>1800&&d>100)?"yes":"no"]);}
  return out;};
C.gdp=function(v){var gdp=v.C+v.I+v.G+(v.X-v.M);if(gdp===0)throw new Err("GDP is zero with these numbers.");
  var out=[["GDP = C + I + G + (X - M)",num(gdp,3)],["Net exports X - M",num(v.X-v.M,3)],"",["Consumption share",pct(v.C/gdp,1)],["Investment share",pct(v.I/gdp,1)],["Government share",pct(v.G/gdp,1)],["Net exports share",pct((v.X-v.M)/gdp,1)]];
  if(v.pop>0)out.push("",["GDP per person (GDP in trillions / population in millions)",money(gdp*1e6/v.pop,0)]);return out;};
C.inflation=function(v){pos(v,"cpi0","cpi1","years");var inf=(v.cpi1-v.cpi0)/v.cpi0,pp=100/Math.pow(1+inf,v.years);
  return [["Inflation = (CPI now - CPI before) / CPI before",pct(inf)],["Price level changed by a factor of",num(v.cpi1/v.cpi0,4)],"",
   ["If this inflation lasts "+v.years+" years, 100 today buys what this buys now",num(pp,1)],["Loss of purchasing power",pct(1-pp/100,1)],["Prices after "+v.years+" years (start = 100)",num(100*Math.pow(1+inf,v.years),1)]];};
C.fisher=function(v){var i=v.i/100,pi=v.pi/100,P=v.principal,n=v.years;if(pi<=-1)throw new Err("Inflation must be above -100 %.");var r=(1+i)/(1+pi)-1;
  var out=[["Real rate r = (1 + i) / (1 + inflation) - 1",pct(r)],["Quick approximation i - inflation",pct(i-pi)],["Savers' real return is",r>0?"positive":r<0?"negative: buying power shrinks":"zero"]];
  if(P>0&&n>0)out.push("",["Money after "+n+" years (nominal)",money(P*Math.pow(1+i,n))],["Same amount in today's prices (real)",money(P*Math.pow(1+r,n))]);return out;};
C.unemp=function(v){nonneg(v,"employed","unemployed","give_up");var E=v.employed,U=v.unemployed,A=v.adults,g=v.give_up,lf=E+U;
  if(lf<=0)throw new Err("The labour force (employed + unemployed) must be greater than zero.");if(A<lf)throw new Err("The adult population cannot be smaller than the labour force.");if(g>U)throw new Err("The number who give up cannot exceed the number unemployed.");
  var out=[["Labour force = employed + unemployed",num(lf,2)],["Unemployment rate = U / (E + U)",pct(U/lf)],["Participation rate = labour force / adults",pct(lf/A)],["Employment-to-population ratio",pct(E/A)]];
  if(g>0)out.push("",["If "+num(g,2)+" of the unemployed stop searching:",""],["   unemployment rate becomes",pct((U-g)/(lf-g))],["   participation rate becomes",pct((lf-g)/A)],"   (no jobs were created, yet the rate falls)");return out;};
C.growth=function(v){pos(v,"y0","y1","years");var out=[["Total growth = (Y1 - Y0) / Y0",pct(v.y1/v.y0-1)],["Average growth per period (CAGR)",pct(Math.pow(v.y1/v.y0,1/v.years)-1)]];
  if(v.g>0)out.push("",["Doubling time at "+v.g+" % by the rule of 70",num(70/v.g,1)+" periods"],["Exact doubling time",num(Math.log(2)/Math.log(1+v.g/100),2)+" periods"],["After 50 periods at "+v.g+" %, the value is multiplied by",num(Math.pow(1+v.g/100,50),2)]);return out;};
C.multiplier=function(v){var mpc=v.mpc,t=v.tax/100,ds=v.spend;if(!(mpc>=0&&mpc<1))throw new Err("MPC must be at least 0 and below 1.");if(!(t>=0&&t<1))throw new Err("The tax rate must be between 0 and 100 %.");
  var k=1/(1-mpc*(1-t)),out=[["Multiplier k = 1 / (1 - MPC (1 - t))",num(k,3)],["Total change in income = k x spending",num(k*ds,3)],"","Rounds of spending:"],r=ds,cum=0;
  for(var i=1;i<=6;i++){cum+=r;out.push("   round "+i+": "+num(r,3)+"   (cumulative "+num(cum,3)+")");r*=mpc*(1-t);}out.push("   ...");return out;};
C.quantity=function(v){pos(v,"M","V","Y","M2");var p=v.M*v.V/v.Y,p2=v.M2*v.V/v.Y;
  return [["Money spent M x V",money(v.M*v.V)],["Price level P = M V / Y",num(p,4)],"",["New price level after M becomes "+money(v.M2),num(p2,4)],["Change in prices (V and Y unchanged)",pct(p2/p-1)],["Change in money supply",pct(v.M2/v.M-1)]];};
C.taylor=function(v){var i=v.rstar+v.pi+v.w_inf*(v.pi-v.target)+v.w_gap*v.gap;
  return [["Neutral real rate r*",num(v.rstar,2)],["+ inflation",num(v.pi,2)],["+ weight x inflation gap",num(v.w_inf*(v.pi-v.target),2)],["+ weight x output gap",num(v.w_gap*v.gap,2)],["Suggested policy rate i (%)",num(i,2)],["Implied real policy rate i - inflation",num(i-v.pi,2)]];};
C.compound=function(v){var pv=v.pv,r=v.r/100,t=v.years,n=v.n;pos(v,"n");nonneg(v,"pv","years");var yr=pv*Math.pow(1+r,t);
  var out=[["Simple interest: PV (1 + r t)",money(pv*(1+r*t))],["Compounded yearly",money(yr)],["Compounded "+n+" times a year",money(pv*Math.pow(1+r/n,n*t))],["Continuous: PV e^(r t)",money(pv*Math.exp(r*t))],"",["Interest earned (yearly compounding)",money(yr-pv)]];
  if(r>0)out.push(["Years to double at this rate",num(Math.log(2)/Math.log(1+r),2)]);return out;};
C.npv=function(v){var cost=v.cost,r=v.rate/100;nonneg(v,"cost");var cfs=parseList(v.flows,"cash flows");if(!cfs.length)throw new Err("Enter at least one cash flow.");if(r<=-1)throw new Err("The discount rate must be above -100 %.");
  var out=["year   cash flow   present value","-".repeat(36)],tot=0;
  cfs.forEach(function(c,i){var pv=c/Math.pow(1+r,i+1);tot+=pv;out.push(String(i+1).padEnd(7)+money(c).padEnd(12)+money(pv));});
  var npv=tot-cost;out.push("",["Sum of present values",money(tot)],["Initial cost",money(cost)],["NPV = sum of PV - cost",money(npv)],["Decision",npv>0?"accept: NPV is positive":npv<0?"reject: NPV is negative":"break-even"]);
  var ir=irr([-cost].concat(cfs));out.push(["Internal rate of return (IRR)",ir!==null?pct(ir):"not defined for these flows"]);
  var cum=-cost,pb=null;cfs.forEach(function(c,i){if(cum+c>=0&&pb===null)pb=i+(c?-cum/c:0);cum+=c;});out.push(["Payback period (undiscounted)",pb!==null?num(pb,2)+" years":"not reached"]);return out;};
C.loan=function(v){var P=v.principal,rate=v.rate/100,k=v.per_year;pos(v,"principal","years","per_year");int_(v,"per_year");var n=Math.round(v.years*k);if(n<1)throw new Err("The loan must have at least one payment.");
  var m=pmt(P,rate/k,n),out=[["Number of payments",""+n],["Payment = P r / (1 - (1 + r)^-n)",money(m)],["Total paid",money(m*n)],["Total interest",money(m*n-P)],["Interest as a share of the loan",pct((m*n-P)/P,1)]];
  var bal=P,r=rate/k,i1=0;for(var j=0;j<Math.min(k,n);j++){var i=bal*r;i1+=i;bal-=m-i;}
  out.push("",["Interest in the first year",money(i1)],["Balance after the first year",money(bal)]);
  if(v.years2>0){var n2=Math.round(v.years2*k),m2=pmt(P,rate/k,n2);out.push("",["For a "+v.years2+"-year term: payment",money(m2)],["   total interest",money(m2*n2-P)]);}return out;};
C.comparative=function(v){pos(v,"a_wheat","a_cloth","b_wheat","b_cloth","hours");var h=v.hours,oca=v.a_wheat/v.a_cloth,ocb=v.b_wheat/v.b_cloth;
  var out=[["Country A: 1 cloth costs (wheat)",num(oca,3)],["Country B: 1 cloth costs (wheat)",num(ocb,3)],["Country A: 1 wheat costs (cloth)",num(1/oca,3)],["Country B: 1 wheat costs (cloth)",num(1/ocb,3)]];
  if(Math.abs(oca-ocb)<1e-12)return out.concat(["","Opportunity costs are equal: there are no gains from specialisation."]);
  var clx=oca<ocb?"A":"B";out.push(["Comparative advantage in cloth","Country "+clx],["Comparative advantage in wheat","Country "+(clx==="A"?"B":"A")]);
  var w0=(v.a_wheat+v.b_wheat)*h/2,c0=(v.a_cloth+v.b_cloth)*h/2,X=clx==="A"?{w:v.a_wheat,c:v.a_cloth}:{w:v.b_wheat,c:v.b_cloth},Y=clx==="A"?{w:v.b_wheat,c:v.b_cloth}:{w:v.a_wheat,c:v.a_cloth};
  var hx=Math.min(h,c0/X.c),hy=Math.max(0,(c0-hx*X.c)/Y.c);out.push("",["No trade, each splits hours equally: wheat / cloth",num(w0,2)+" / "+num(c0,2)]);
  if(hy>h+1e-9)out.push("Specialisation cannot keep the same cloth output with these hours.");
  else{var w1=(h-hx)*X.w+(h-hy)*Y.w;out.push(["Specialise (cloth made mostly by "+clx+"), same cloth: wheat / cloth",num(w1,2)+" / "+num(c0,2)],["Extra wheat for the same cloth",num(w1-w0,2)]);}return out;};
C.gini=function(v){var s=parseList(v.shares,"income shares");if(s.length<2||s.some(function(x){return x<0;})||s.reduce(function(a,b){return a+b;},0)<=0)throw new Err("Enter at least two non-negative income shares, poorest group first.");
  var tot=s.reduce(function(a,b){return a+b;},0),sh=s.map(function(x){return x/tot;}),n=sh.length,cum=[],prev=0,area=0;
  sh.forEach(function(x){cum.push(prev+x);area+=(1/n)*(prev+prev+x);prev+=x;});
  return [["Groups (assumed equal in population)",""+n],["Shares of total income",sh.map(function(x){return pct(x,1);}).join(", ")],["Cumulative shares (Lorenz points)",cum.map(function(c){return num(c,2);}).join(", ")],
   ["Gini = 1 - sum of (dX)(Y_k + Y_k-1)",num(1-area,3)],["Share of the richest group / poorest group",pct(sh[n-1],1)+" / "+pct(sh[0],1)],["Richest-to-poorest ratio",sh[0]>0?num(sh[n-1]/sh[0],1):"infinite"]];};

function F(key,label,def,hint,kind,optional){return {key:key,label:label,def:def,hint:hint||"",kind:kind||"num"};}
var DS=function(){return [F("a","Demand intercept a   (Qd = a - bP)",100),F("b","Demand slope b",2),F("c","Supply intercept c   (Qs = c + dP)",-20),F("d","Supply slope d",2)];};
var GROUPS=[
 {name:"Markets, prices and firms",color:"#1f6f8b",tests:[
  {id:"equilibrium",file:"supply-demand.html",title:"Supply and Demand Equilibrium",formula:"Qd = a - bP     Qs = c + dP     equilibrium P* = (a - c) / (b + d)",desc:"Find the price where quantity demanded equals quantity supplied, and test any other price",fields:DS().concat([F("test_price","Test price (0 = skip)",40)])},
  {id:"elasticity",file:"price-elasticity.html",title:"Price Elasticity of Demand",formula:"E = (% change in quantity) / (% change in price)   (midpoint method)",desc:"How strongly buyers react to a price change, and what happens to revenue",fields:[F("p1","Price before",10),F("q1","Quantity before",100),F("p2","Price after",12),F("q2","Quantity after",80)]},
  {id:"surplus",file:"surplus-tax.html",title:"Consumer and Producer Surplus, Tax",formula:"CS = 1/2 (a/b - P*) Q*     PS = 1/2 (P* + c/d) Q*     deadweight loss = 1/2 t (Q* - Qtax)",desc:"Gains from trade and the cost of a per-unit tax with linear demand and supply",fields:DS().concat([F("tax","Tax per unit",8)])},
  {id:"mrmc",file:"profit-mr-mc.html",title:"Profit Maximisation (MR = MC)",formula:"Profit = TR - TC     maximum where MR = MC",desc:"A firm with demand P = intercept - slope x Q and constant marginal cost",fields:[F("alpha","Demand intercept (price at Q = 0)",100),F("beta","Demand slope",1),F("fixed","Fixed cost",20),F("mc","Marginal cost per unit",10)]},
  {id:"costs",file:"average-marginal-cost.html",title:"Average and Marginal Cost",formula:"TC = F + bQ + cQ^2     ATC = TC / Q     MC = b + 2cQ",desc:"Cost per unit and the extra cost of the next unit",fields:[F("fixed","Fixed cost F",100),F("b","Variable cost per unit b",2),F("c","Rising-cost coefficient c",0.5),F("q","Quantity Q",10)]},
  {id:"cobb",file:"cobb-douglas.html",title:"Cobb-Douglas Production Function",formula:"Y = A K^a L^(1-a)",desc:"Output from capital, labour and technology, with diminishing returns",fields:[F("A","Technology A",2),F("alpha","Capital exponent a (0 to 1)",0.3),F("K","Capital K",100),F("L","Labour L",400)]},
  {id:"hhi",file:"hhi-concentration.html",title:"HHI Market Concentration",formula:"HHI = sum of squared market shares     merger change = 2 x s_A x s_B",desc:"How concentrated a market is, with an optional merger test. Shares in percent, comma separated",fields:[F("shares","Market shares (%)","40, 30, 20, 10","","text"),F("merge","Merge firms number (e.g. 3, 4)","3, 4","leave empty to skip","text")]}]},
 {name:"The whole economy",color:"#9a3b3b",tests:[
  {id:"gdp",file:"gdp.html",title:"Gross Domestic Product",formula:"GDP = C + I + G + (X - M)",desc:"Add up spending on consumption, investment, government and net exports (trillions)",fields:[F("C","Consumption C (trillion)",14),F("I","Investment I",4),F("G","Government G",3.5),F("X","Exports X",2.5),F("M","Imports M",3),F("pop","Population (millions, 0 = skip)",70)]},
  {id:"inflation",file:"inflation.html",title:"Inflation and the Price Index",formula:"Inflation = (CPI_now - CPI_before) / CPI_before",desc:"Inflation from a price index, and its effect on the buying power of money",fields:[F("cpi0","CPI a year ago",300),F("cpi1","CPI now",309),F("years","Years to project the purchasing-power loss",10)]},
  {id:"fisher",file:"real-interest-rate.html",title:"Real Interest Rate (Fisher)",formula:"1 + i = (1 + r)(1 + inflation)     r = (1 + i)/(1 + inflation) - 1",desc:"The return on savings after allowing for rising prices",fields:[F("i","Nominal interest rate (%)",5),F("pi","Inflation (%)",3),F("principal","Amount saved",1000),F("years","Years",10)]},
  {id:"unemp",file:"unemployment.html",title:"Unemployment and Participation",formula:"Unemployment rate = U / (E + U)     participation = labour force / adults",desc:"Counts in millions (or any unit). Optionally see how people who stop searching change the rate",fields:[F("employed","Employed",95),F("unemployed","Unemployed",5),F("adults","Adult population",160),F("give_up","Unemployed who stop searching",2)]},
  {id:"growth",file:"growth-rule-of-70.html",title:"Growth Rates and the Rule of 70",formula:"CAGR = (Y_end / Y_start)^(1/n) - 1     doubling time = 70 / g",desc:"Average growth between two values, and the doubling time of a given growth rate",fields:[F("y0","Starting value Y0",100),F("y1","Ending value Y1",150),F("years","Number of periods",10),F("g","Growth rate for doubling time (%, 0 = skip)",3.5)]},
  {id:"multiplier",file:"multiplier.html",title:"Keynesian Spending Multiplier",formula:"k = 1 / (1 - MPC (1 - t))     change in income = k x change in spending",desc:"How a first round of spending grows through successive rounds of consumption",fields:[F("mpc","Marginal propensity to consume (0 to <1)",0.8),F("tax","Income tax rate (%)",0),F("spend","Initial spending change",10)]},
  {id:"quantity",file:"quantity-theory.html",title:"Quantity Theory of Money",formula:"M x V = P x Y",desc:"With velocity and real output fixed, prices move in proportion to the money supply",fields:[F("M","Money supply M",2000),F("V","Velocity V",5),F("Y","Real output Y",10000),F("M2","New money supply",2200)]},
  {id:"taylor",file:"taylor-rule.html",title:"Taylor Rule",formula:"i = r* + inflation + w1 (inflation - target) + w2 (output gap)",desc:"A benchmark for the central bank's interest rate (all in percent)",fields:[F("rstar","Neutral real rate r* (%)",2),F("pi","Inflation (%)",4),F("target","Inflation target (%)",2),F("gap","Output gap (%)",-1),F("w_inf","Weight on inflation gap",0.5),F("w_gap","Weight on output gap",0.5)]}]},
 {name:"Money, interest and investment",color:"#5b7f2b",tests:[
  {id:"compound",file:"compound-interest.html",title:"Compound Interest",formula:"FV = PV (1 + r/n)^(n t)     continuous: FV = PV e^(r t)",desc:"How a sum grows with simple interest and with different compounding frequencies",fields:[F("pv","Amount today",1000),F("r","Annual interest rate (%)",5),F("years","Years",10),F("n","Compounding periods per year",12)]},
  {id:"npv",file:"npv-irr.html",title:"Net Present Value and IRR",formula:"NPV = sum of CF_t / (1 + r)^t - initial cost",desc:"Initial cost, discount rate and the cash flow at the end of each year (comma separated)",fields:[F("cost","Initial cost",1000),F("rate","Discount rate (%)",10),F("flows","Cash flows, year 1, 2, 3...","400, 400, 400, 400","","text")]},
  {id:"loan",file:"loan-payment.html",title:"Loan Payment",formula:"Payment = P r / (1 - (1 + r)^-n)",desc:"Fixed payment on a loan or mortgage, total interest, and a comparison with a shorter term",fields:[F("principal","Loan amount",200000),F("rate","Annual interest rate (%)",6),F("years","Term in years",30),F("per_year","Payments per year",12),F("years2","Compare with term (years, 0 = skip)",15)]}]},
 {name:"Trade and inequality",color:"#7a4fa0",tests:[
  {id:"comparative",file:"comparative-advantage.html",title:"Comparative Advantage",formula:"opportunity cost of cloth = wheat given up per cloth",desc:"Output per hour of two countries: who should specialise in what, and the gain from trade",fields:[F("a_wheat","Country A: wheat per hour",6),F("a_cloth","Country A: cloth per hour",3),F("b_wheat","Country B: wheat per hour",2),F("b_cloth","Country B: cloth per hour",2),F("hours","Hours available in each country",10)]},
  {id:"gini",file:"gini-coefficient.html",title:"Gini Coefficient",formula:"Gini = 1 - sum of (X_k - X_k-1)(Y_k + Y_k-1)",desc:"Income shares of equal-size groups, poorest first (converted to shares automatically)",fields:[F("shares","Income shares, poorest to richest (%)","5, 10, 15, 25, 45","","text")]}]}];

function allTests(){var o=[];GROUPS.forEach(function(g){g.tests.forEach(function(t){t.group=g;o.push(t);});});return o;}
function run(t,raw){try{var v={};t.fields.forEach(function(f){var s=String(raw[f.key]).trim();if(f.kind==="text"){v[f.key]=s;return;}
    if(s==="")throw new Err("Please fill in: "+f.label);var x=Number(s.replace(",","."));if(isNaN(x)||!isFinite(x))throw new Err("'"+s+"' is not a number (field: "+f.label+").");v[f.key]=x;});
  var rows=C[t.id](v),w=0;rows.forEach(function(r){if(Array.isArray(r))w=Math.max(w,r[0].length);});w=Math.min(w,70);
  return {ok:true,text:rows.map(function(r){return Array.isArray(r)?r[0].padEnd(w)+" : "+r[1]:r;}).join("\n")};
 }catch(e){if(e instanceof Err)return {ok:false,text:e.message};return {ok:false,text:"Cannot calculate with these values. Please check the inputs."};}}
function esc(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/"/g,"&quot;");}
function render(id){
  var t=allTests().filter(function(x){return x.id===id;})[0];if(!t)return;document.title=t.title+" - Economics Formula Calculators";
  var h='<header style="border-color:'+t.group.color+'"><a class="back" href="index.html" target="_blank" rel="noopener">&larr; All calculators</a><div class="grp" style="color:'+t.group.color+'">'+esc(t.group.name)+'</div><h1>'+esc(t.title)+'</h1></header><main>'+
   '<div class="formula">'+esc(t.formula)+'</div><p class="desc">'+esc(t.desc)+'.</p><form id="f" class="card" autocomplete="off"><h2>Inputs</h2><div class="grid">';
  t.fields.forEach(function(f){h+='<label for="'+f.key+'">'+esc(f.label)+'</label><div><input id="'+f.key+'" name="'+f.key+'" type="text" '+(f.kind==="text"?'class="wide"':'inputmode="decimal"')+' value="'+esc(f.def)+'">'+(f.hint?'<span class="hint">'+esc(f.hint)+'</span>':'')+'</div>';});
  h+='</div><div class="btns"><button type="submit" class="primary" style="background:'+t.group.color+'">Calculate</button><button type="button" id="reset">Reset to example</button><button type="button" id="clear">Clear</button></div></form>'+
   '<div class="card"><h2>Results</h2><pre id="out" aria-live="polite"></pre></div><p class="foot">Educational use only. Not financial or investment advice; numbers and formulas are simplified. Everything is calculated in your browser, nothing is sent anywhere.</p></main>';
  document.body.innerHTML=h;var out=document.getElementById("out");
  function vals(){var r={};t.fields.forEach(function(f){r[f.key]=document.getElementById(f.key).value;});return r;}
  function calc(){var r=run(t,vals());out.className=r.ok?"":"err";out.textContent=r.ok?r.text:"Input problem: "+r.text;}
  document.getElementById("f").addEventListener("submit",function(e){e.preventDefault();calc();});
  document.getElementById("reset").onclick=function(){t.fields.forEach(function(f){document.getElementById(f.key).value=f.def;});calc();};
  document.getElementById("clear").onclick=function(){t.fields.forEach(function(f){document.getElementById(f.key).value="";});out.className="";out.textContent="";};calc();}
function renderIndex(){
  var h='<header class="home"><h1>Economics Formula Calculators</h1><p>Choose a calculator. Each one opens in its own browser tab, pre-filled with a worked example.</p></header><main>';
  GROUPS.forEach(function(g){h+='<section><h2 style="color:'+g.color+'">'+esc(g.name)+'</h2><div class="tiles">';
    g.tests.forEach(function(t){h+='<a class="tile" style="border-left-color:'+g.color+'" href="'+t.file+'" target="_blank" rel="noopener"><strong>'+esc(t.title)+'</strong><span>'+esc(t.desc.split(". ")[0])+'</span></a>';});h+='</div></section>';});
  h+='<p class="foot">Educational use only. Not financial or investment advice. Works offline: keep all files in the same folder.</p></main>';document.body.innerHTML=h;}
var API={C:C,GROUPS:GROUPS,allTests:allTests,run:run,render:render,renderIndex:renderIndex};
if(typeof window!=="undefined")window.EconCalc=API;if(typeof module!=="undefined")module.exports=API;
})();
