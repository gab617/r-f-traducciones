/* eslint-disable react/prop-types */


function Node({
  n,
  color,
  active,
  reached,
  marked,
  isNext,
  pending,
  failed,
  laneColor,
  onTap
}) {


const size =
  isNext || pending
  ? 2.8
  :
  marked
  ? 2.5
  :
  active
  ? 2.1
  :
  1.6;



return (

<g
  onClick={onTap}
  className="cursor-pointer"
>


{/* área táctil móvil */}

<circle

cx={n.x}

cy={n.y}

r="4"

fill="transparent"

/>




{/* aura del próximo */}

{
isNext || pending ?

<>

<circle

cx={n.x}

cy={n.y}

r="5"

fill={laneColor}

opacity=".15"

filter="url(#blur)"

className="aventura-node-glow"

/>


<circle

cx={n.x}

cy={n.y}

r={isNext ? "3.8" : "6"}

fill="none"

stroke={laneColor}

strokeWidth={isNext ? ".45" : ".6"}

className="aventura-node-pulse"

/>

</>

: null

}




{/* aura cristal */}

{
(active || marked) &&

<circle

cx={n.x}

cy={n.y}

r={size+1.5}

fill={laneColor}

opacity=".18"

filter="url(#blur)"

/>

}




{/* cristal exterior */}

<path

className={marked ? "aventura-node-land" : undefined}

d={`
M ${n.x} ${n.y-size}
L ${n.x+size*.75} ${n.y}
L ${n.x} ${n.y+size}
L ${n.x-size*.75} ${n.y}
Z
`}

fill={
marked
?
laneColor
:
active
?
"rgba(255,255,255,.15)"
:
"rgba(255,255,255,.08)"
}


stroke={
marked
?
laneColor
:
active
?
color
:
"rgba(255,255,255,.2)"
}


strokeWidth=".45"



/>




{/* brillo interior */}

<path

d={`
M ${n.x} ${n.y-size*.65}
L ${n.x+size*.45} ${n.y}
L ${n.x} ${n.y-size*.1}
Z
`}

fill="rgba(255,255,255,.45)"

opacity={
marked
?
".9"
:
".3"
}

/>




{/* estrella completado */}

{
marked &&

<text

x={n.x}

y={n.y+1}

textAnchor="middle"

fontSize="2.2"

>
⭐

</text>

}





{/* fallo: marcador de error sobre el nodo */}

{
failed &&

<g
  className="aventura-node-fail"
  pointerEvents="none"
>

<circle

cx={n.x}

cy={n.y}

r={size+2.2}

fill="none"

stroke="#f87171"

strokeWidth=".5"

strokeDasharray="1.4 1.4"

opacity=".9"

/>


<text

x={n.x+size+1.6}

y={n.y-size-0.8}

textAnchor="middle"

fontSize="3"

fontWeight="bold"

fill="#f87171"

>

✗

</text>

</g>

}





{/* punto de niveles pasados */}

{
reached &&
!marked &&
!pending &&

<circle

cx={n.x}

cy={n.y}

r=".55"

fill="white"

opacity=".8"

/>

}




</g>

)

}


export default Node;