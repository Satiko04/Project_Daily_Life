# Daily Life

## 1. Visão do produto

O **Daily Life** será um sistema simples para planejar, acompanhar e revisar as atividades da rotina diária. A proposta é ajudar a pessoa a visualizar o que precisa ser feito, organizar as tarefas por horário e perceber o progresso do dia sem criar uma rotina difícil de manter.

O sistema deve funcionar bem para compromissos, tarefas domésticas, estudos, trabalho, autocuidado e atividades recorrentes.

## 2. Problema que o sistema resolve

As atividades do dia costumam ficar espalhadas em mensagens, anotações e na memória. Isso dificulta saber o que é prioridade, o que já foi concluído e o que precisa ser transferido para outro dia.

O Daily Life centraliza essas informações em uma agenda visual e rápida de atualizar.

## 3. Objetivos

- Organizar as atividades em uma visão única do dia.
- Permitir que uma tarefa seja registrada em poucos segundos.
- Destacar o que está pendente, concluído ou atrasado.
- Ajudar a pessoa a definir prioridades realistas.
- Preservar os dados e permitir sua exportação.
- Manter a interface leve, acessível e adequada para celular.

## 4. Público e situações de uso

- Pessoas que querem organizar compromissos e tarefas pessoais.
- Estudantes que precisam dividir estudos, pausas e entregas.
- Profissionais que desejam planejar o expediente.
- Pessoas que cuidam da casa e precisam acompanhar tarefas recorrentes.
- Qualquer pessoa que queira criar uma rotina mais previsível.

## 5. Conceito central

O sistema é orientado pelo **dia atual**. A tela principal deve responder rapidamente a três perguntas:

1. O que eu preciso fazer hoje?
2. O que já foi concluído?
3. O que merece minha atenção agora?

Cada atividade deve possuir, no mínimo:

- descrição;
- horário;
- status: pendente ou concluída;
- identificador único.

Como evolução, a atividade poderá receber categoria, prioridade, observação e recorrência. A atividade já possui horário de início, horário de fim e temporizador Pomodoro.

## 6. Escopo do MVP

O primeiro lançamento deve ser pequeno e funcional:

- Adicionar uma atividade com horário e descrição.
- Exibir atividades agrupadas por horário.
- Marcar uma atividade como concluída ou pendente.
- Excluir uma atividade.
- Limpar todas as atividades após confirmação.
- Salvar os dados no navegador.
- Exportar os dados em JSON.
- Adaptar a interface para computador e celular.
- Exibir a data atual e um estado vazio quando não houver atividades.

Esses itens correspondem à base já implementada no projeto.

## 7. Fluxo principal do usuário

1. A pessoa abre o Daily Life e vê a data atual.
2. Informa o horário e a descrição da atividade.
3. Adiciona a atividade à agenda.
4. Acompanha a lista ao longo do dia.
5. Marca cada atividade concluída quando finalizá-la.
6. Remove o que foi cancelado ou exporta os dados quando necessário.

O cadastro deve exigir o mínimo de informação possível. Recursos como categoria e prioridade devem complementar o fluxo, nunca impedir o registro rápido de uma atividade.

## 8. Evolução planejada

### Fase 2: controle da rotina

- Editar uma atividade já cadastrada.
- Filtrar por status: todas, pendentes e concluídas.
- Mostrar contadores de progresso do dia.
- Permitir atividades sem horário definido.
- Adicionar prioridade e categorias com cores.
- Diferenciar atividade atrasada, atual e futura.

### Fase 3: planejamento

- Navegar entre dias.
- Copiar ou mover atividades para outra data.
- Criar atividades recorrentes.
- Definir duração e intervalo de horário.
- Criar modelos de rotina, como “dia de estudos” ou “rotina de trabalho”.

### Fase 4: acompanhamento

- Histórico diário e semanal.
- Relatório de atividades concluídas e adiadas.
- Metas de rotina e lembretes opcionais.
- Sincronização entre dispositivos, caso exista um backend e autenticação.

## 9. Regras de negócio

- Uma atividade precisa ter descrição não vazia.
- O horário deve ser válido quando a atividade for agendada.
- Atividades concluídas permanecem visíveis até serem excluídas ou arquivadas.
- A ordenação padrão deve ser por horário e, dentro do mesmo horário, pela ordem de criação.
- A exclusão em massa exige confirmação explícita.
- Os dados locais não devem ser enviados para um servidor no MVP.
- O sistema deve escapar o texto da atividade antes de inseri-lo na página.

## 10. Modelo de dados sugerido

```text
Atividade
	id: identificador único
	data: data da atividade
	horario: horário opcional
	texto: descrição
	concluida: booleano
	prioridade: baixa | média | alta
	categoria: trabalho | estudo | casa | saúde | pessoal | outra
	duracaoMinutos: número opcional
	recorrencia: nenhuma | diária | semanal | personalizada
```

No MVP, `id`, `inicio`, `fim`, `texto` e `concluida` são utilizados. O temporizador trabalha em ciclos de 25 minutos de foco e 5 minutos de pausa, com controles independentes para cada atividade.

## 11. Critérios de sucesso

- Registrar uma atividade em menos de 10 segundos.
- Encontrar facilmente a próxima atividade do dia.
- Atualizar o status sem recarregar a página.
- Não perder atividades ao fechar e reabrir o navegador.
- Usar a aplicação confortavelmente em telas pequenas.
- Permitir que a pessoa entenda seu progresso sem precisar abrir outra tela.

## 12. Direção de interface

A tela principal deve priorizar a agenda do dia, com hierarquia visual clara:

- cabeçalho com data e resumo do progresso;
- formulário curto para adicionar atividade;
- lista agrupada por horário;
- estado visual para atividade concluída;
- ações de editar, concluir e excluir próximas da atividade;
- ações destrutivas separadas e protegidas por confirmação.

O design deve ser acolhedor, mas objetivo. A rotina é consultada várias vezes ao dia, então a leitura e a atualização precisam ser mais importantes do que elementos decorativos.

## 13. Decisões técnicas atuais

- **HTML5:** estrutura da aplicação.
- **CSS3:** layout responsivo e identidade visual.
- **JavaScript puro:** comportamento da interface.
- **IndexedDB:** armazenamento local das atividades.
- **JSON:** formato de exportação.

## 14. Próximo passo recomendado

Antes de adicionar muitas funcionalidades, consolidar o MVP com três melhorias de alto valor:

1. permitir editar uma atividade;
2. exibir o progresso do dia, como “3 de 5 concluídas”;
3. permitir navegar entre dias, mantendo as atividades associadas à data correta.

Essas melhorias transformam a agenda atual em um organizador de rotina sem aumentar demais a complexidade inicial.

### Ideias para ser adicionadas

As ideias abaixo foram implementadas:

1. Cada atividade possui horário de início e fim.
2. Cada atividade possui um temporizador Pomodoro independente, com ciclos de 25 minutos de foco e 5 minutos de pausa, além de iniciar, pausar e reiniciar.
