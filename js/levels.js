// Níveis de aprendizagem e testes rápidos — JuzzsHealth 2.4
// Conteúdo educativo de demonstração. Deve ser revisto por profissionais de saúde antes de qualquer uso oficial.
const JHLevels = (() => {
  const LEVELS = [
    {n:1,name:"Iniciante",min:0,desc:"Começaste a caminhada. Revê as explicações e tenta outra vez."},
    {n:2,name:"Aprendiz",min:60,desc:"Dominas o essencial, com margem para melhorar."},
    {n:3,name:"Praticante",min:80,desc:"Aplicas bem as técnicas na maior parte das situações."},
    {n:4,name:"Referência",min:100,desc:"Estás pronto para orientar colegas e partilhar casos."}
  ];
  // d = dificuldade (1 a 3), a = índice da resposta certa em o, e = explicação mostrada depois de responder.
  const TOPICS = {
    estudante: {id:"higiene-maos", title:"Técnica de lavagem das mãos", source:"Baseado nas recomendações da OMS para a higiene das mãos.", questions:[
      {d:1,q:"Quanto tempo deve durar o procedimento completo de lavagem das mãos com água e sabão?",o:["5 a 10 segundos","20 a 30 segundos","40 a 60 segundos","Mais de 3 minutos"],a:2,e:"A OMS recomenda 40 a 60 segundos para o procedimento completo: molhar, ensaboar, friccionar, enxaguar e secar."},
      {d:1,q:"As mãos estão visivelmente sujas. O que deves fazer?",o:["Friccionar apenas com solução alcoólica","Lavar com água e sabão","Calçar luvas por cima","Limpar as mãos à roupa"],a:1,e:"Com sujidade visível, a solução alcoólica não chega: lavam-se as mãos com água e sabão."},
      {d:1,q:"Quanto tempo deve durar a fricção das mãos com solução alcoólica?",o:["Cerca de 5 segundos","Cerca de 20 a 30 segundos, até as mãos secarem","Cerca de 2 minutos","Basta uma gota e sacudir"],a:1,e:"Friccionam-se todas as superfícies durante cerca de 20 a 30 segundos, até as mãos ficarem secas."},
      {d:1,q:"Qual é a melhor forma de secar as mãos depois de as lavar?",o:["Com um pano de uso comum partilhado","Com toalha de papel descartável","Sacudindo as mãos no ar","Na própria roupa"],a:1,e:"Usa-se toalha descartável, de uso único. Panos partilhados voltam a contaminar as mãos."},
      {d:2,q:"Qual destes é um dos 5 momentos da OMS para a higiene das mãos?",o:["Apenas ao chegar ao serviço","Antes de tocar num doente","Somente no fim do turno","Só depois de usar luvas"],a:1,e:"Os 5 momentos: antes de tocar no doente, antes de procedimentos limpos ou assépticos, após risco de exposição a fluidos corporais, após tocar no doente e após tocar na área envolvente do doente."},
      {d:2,q:"As luvas substituem a higiene das mãos?",o:["Sim, se forem novas","Não: faz-se higiene das mãos antes de as calçar e depois de as retirar","Sim, em qualquer procedimento","Só quando as mãos estão limpas"],a:1,e:"As luvas não substituem a higiene das mãos e podem ter microfuros. A higiene faz-se antes de calçar e depois de retirar."},
      {d:2,q:"Depois de enxaguar e secar, como deves fechar uma torneira de manípulo?",o:["Com as mãos molhadas, sem cuidado","Com a toalha descartável que usaste para secar","Deixando a torneira aberta","Com a bata"],a:1,e:"A toalha descartável evita voltar a tocar numa superfície contaminada com as mãos já limpas."},
      {d:2,q:"Depois de molhar as mãos e aplicar sabão suficiente para cobrir todas as superfícies, qual é o passo seguinte da técnica da OMS?",o:["Friccionar palma contra palma","Enxaguar logo de seguida","Secar com toalha","Fechar a torneira"],a:0,e:"Segue-se a fricção: palma com palma, costas das mãos com os dedos entrelaçados, entre os dedos, polegares e pontas dos dedos."},
      {d:2,q:"Que zonas costumam ser esquecidas e merecem atenção especial?",o:["Apenas as palmas","Polegares, pontas dos dedos e espaços entre os dedos","Apenas os pulsos","Nenhuma: todas ficam sempre limpas"],a:1,e:"A técnica da OMS inclui a fricção rotativa dos polegares e das pontas dos dedos e entre os dedos, zonas facilmente esquecidas."},
      {d:3,q:"Qual destas práticas é adequada em contexto de cuidados de saúde?",o:["Usar unhas artificiais, porque se lavam bem","Manter as unhas curtas e naturais e retirar anéis e pulseiras","Usar anéis, porque a luva os protege","Ter unhas compridas para facilitar a limpeza"],a:1,e:"Unhas artificiais ou compridas e joias acumulam microrganismos e dificultam a higiene das mãos."},
      {d:3,q:"Cuidaste de um doente com diarreia por Clostridioides difficile. Qual é a melhor escolha para as mãos?",o:["Apenas solução alcoólica","Lavar com água e sabão","Apenas calçar luvas novas","Não é necessária higiene das mãos"],a:1,e:"Os esporos de C. difficile resistem ao álcool. Lavar com água e sabão ajuda a removê-los."}
    ]},
    profissional: {id:"precaucoes-padrao", title:"Precauções padrão e segurança", source:"Baseado em boas práticas de precauções padrão (OMS e CDC).", questions:[
      {d:1,q:"Qual é a regra para agulhas e seringas em injeções?",o:["Agulha e seringa novas e estéreis para cada injeção e cada doente","Mudar só a agulha e reutilizar a seringa","Reutilizar entre doentes depois de enxaguar","Reutilizar sempre que o frasco for de dose única"],a:0,e:"Nunca se reutilizam agulhas nem seringas: cada injeção usa material novo e estéril."},
      {d:1,q:"O que fazer a uma agulha usada?",o:["Reencapsular com as duas mãos para ficar segura","Descartá-la de imediato no contentor de cortantes, sem reencapsular","Deixá-la na bandeja até ao fim do turno","Dobrá-la e deitá-la no lixo comum"],a:1,e:"Reencapsular é uma causa frequente de picadas. Descarta-se logo no contentor de cortantes."},
      {d:1,q:"Como confirmar a identidade do doente antes de um procedimento?",o:["Apenas pelo número da cama","Com dois identificadores, por exemplo nome completo e data de nascimento","Perguntando apenas: é o Sr. X?","Apenas pela cor da pulseira"],a:1,e:"Usam-se pelo menos dois identificadores e, se possível, pede-se ao doente que diga o próprio nome."},
      {d:1,q:"A quem se aplicam as precauções padrão?",o:["Apenas a doentes com infeção conhecida","A todos os doentes, independentemente do diagnóstico","Apenas a doentes em isolamento","Apenas em cirurgia"],a:1,e:"Aplicam-se a todos os doentes, porque nem sempre se sabe quem tem uma infeção transmissível."},
      {d:2,q:"Em geral, qual é o primeiro equipamento de proteção a retirar?",o:["A máscara","As luvas","A bata","A touca"],a:1,e:"As luvas são o item mais contaminado e saem primeiro. Seguem-se a proteção ocular e a bata e, por fim, a máscara, sempre com higiene das mãos no fim."},
      {d:2,q:"Quando se deve substituir um contentor de cortantes?",o:["Só quando transborda","Quando atinge a linha de enchimento, cerca de três quartos, sem nunca forçar","Depois de comprimir o conteúdo","Nunca: esvazia-se e reutiliza-se"],a:1,e:"Contentores demasiado cheios causam picadas. Nunca se comprime nem se esvazia à mão."},
      {d:2,q:"Qual é a etiqueta respiratória adequada ao tossir ou espirrar?",o:["Tossir para a mão e continuar","Cobrir com o cotovelo flexionado ou com lenço descartável e higienizar as mãos","Tossir para a luva","Virar a cara sem cobrir"],a:1,e:"Cobre-se a boca e o nariz, descarta-se o lenço e fazem-se as mãos limpas a seguir."},
      {d:2,q:"Quando é necessário usar máscara e proteção ocular?",o:["Sempre, em qualquer contacto","Quando existe risco de salpicos de sangue ou fluidos corporais","Apenas em cirurgia","Nunca, se usar luvas"],a:1,e:"A proteção da face é para situações com risco de salpicos ou projeção de fluidos."},
      {d:3,q:"Picaste-te com uma agulha usada num doente. O que deves fazer?",o:["Espremer a ferida e comunicar no fim do mês","Lavar a zona com água e sabão, sem esfregar nem espremer, e comunicar de imediato para avaliação","Aplicar lixívia concentrada na ferida","Ignorar, se a agulha parecia limpa"],a:1,e:"Lava-se a zona e comunica-se logo, para avaliar o risco e iniciar profilaxia pós-exposição, se indicada."},
      {d:3,q:"Há um pequeno derrame de sangue numa superfície. Qual é a atitude correta?",o:["Limpar com as mãos nuas e lavar depois","Usar luvas, remover o derrame e desinfetar a superfície segundo o protocolo da instituição","Cobrir com papel e deixar secar","Ignorar se for pouco"],a:1,e:"Usam-se luvas e o procedimento definido pela instituição para remover o derrame e desinfetar."}
    ]}
  };
  const shuffle = a => { const r=[...a]; for(let i=r.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [r[i],r[j]]=[r[j],r[i]]; } return r; };
  const canTake = role => !!TOPICS[role];
  // Teste dinâmico: 5 perguntas sorteadas (2 fáceis, 2 médias, 1 difícil), ordem das opções baralhada a cada tentativa.
  function start(role){
    const t = TOPICS[role]; if(!t) return null;
    const pick = (d,n) => shuffle(t.questions.filter(q => q.d === d)).slice(0,n);
    const items = [...pick(1,2),...pick(2,2),...pick(3,1)].map(q => {
      const opts = shuffle(q.o.map((text,i) => ({text,ok:i===q.a})));
      return {q:q.q,o:opts.map(x=>x.text),a:opts.findIndex(x=>x.ok),e:q.e};
    });
    return {title:t.title,source:t.source,items,i:0,picked:null,correct:0,result:null};
  }
  return {LEVELS,TOPICS,canTake,start};
})();
