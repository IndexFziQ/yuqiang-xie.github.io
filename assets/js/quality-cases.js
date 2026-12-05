// A pair of labels is always [English, Chinese]. Film scores come from the
// November 18 Kimi picture review. The interactive case is an editorial example.
window.storyReviewCases = {
  film: {
    tab: ['Short drama','短剧'], title: ['Lycan King','Lycan King'],
    names: [['Episode 1 · v0.4','第一集 · v0.4'],['Episode 2 · v0.3','第二集 · v0.3']],
    source: ['Kimi’s episode scores · selected frames from the reviewed cuts · 18 Nov 2026','Kimi 分集审片分 · 下图为受评版本的抽帧 · 2026 年 11 月 18 日'],
    method: ['Eight visual criteria scored from 0 (unusable) to 5 (exceptional). The evidence was sampled frames and dialogue transcripts. Audio was unscored. The player uses the later Episode 2 mix.','八项画面指标，0 分不可用，5 分突出。评审依据为抽帧与对白文本，声音未计分。上方第二集采用后来的 r5 混音。'],
    initial: 2,
    rows: [
      {axis:['Causality','叙事因果'],ask:['Can we see what caused the next beat?','看得出下一步为什么发生吗？'],scores:[4,4],time:[108.5,60.5],notes:[['Elara leaves before the gold light on Caleb’s chest fades.','伊拉拉先走，随后凯勒布胸口的金光才散去。'],['The threat to her child drives the jump.','孩子受到威胁，她才决定跳崖。']]},
      {axis:['Performance','表演情绪'],ask:['Does the reaction change?','角色的反应有变化吗？'],scores:[3,3],time:[90.5,39.5],notes:[['His frown recurs through the argument.','争执中，凯勒布多次皱眉。'],['Her taunting smile repeats.','塞莱娜几次威胁都在冷笑。']]},
      {axis:['Staging','空间调度'],ask:['Where is each character standing?','两个人分别站在哪里？'],scores:[3,2],time:[1.5,70.5],notes:[['One wide shot establishes who kneels and who stands.','一个全景交代了谁跪着、谁站着。'],['The rock ledge has no landmark linking it to the cliff.','岩台上缺少参照物，难判断它离崖边多远。']]},
      {axis:['Framing','构图景别'],ask:['What draws your eye first?','第一眼看向哪里？'],scores:[4,4],time:[14.5,54.5],notes:[['Her reaction carries the accusation.','指控落下，画面把注意力留在她脸上。'],['The wide shot makes the drop visible.','崖边全景让下方的落差一目了然。']]},
      {axis:['Pacing','剪辑节奏'],ask:['What do we learn from the next shot?','下一个镜头交代了什么？'],scores:[3,3],time:[51.5,32.5],notes:[['Some verdict reactions repeat the wide shot.','宣判后的部分反应镜头重复了全景的信息。'],['The exchange at the ledge lingers before the jump.','崖边的正反打停留较久，才进入跳崖动作。']]},
      {axis:['Continuity','人物状态'],ask:['Do clothing and injuries match between shots?','前后两个镜头里，衣服和伤痕对得上吗？'],scores:[4,4],time:[17.5,8.5],notes:[['Pregnancy, wet dress and injuries carry through.','孕态、湿裙和伤痕持续可辨。'],['The wet, soiled dress carries into the flight.','逃亡段延续了湿污的裙装。']]},
      {axis:['Lighting','光影色彩'],ask:['Do adjacent shots share a light source?','换了机位，光源还说得通吗？'],scores:[4,4],time:[61.5,54.5],notes:[['Warm torchlight reads against the cold square.','火炬的暖光和广场的冷色相互呼应。'],['Moonlight holds across the mist and wet rock.','月光接住了雾气和湿岩上的反光。']]},
      {axis:['Contact','动作接触'],ask:['Can you follow the transfer of weight?','看得出身体的重量转移到哪儿吗？'],scores:[3,2],time:[66.5,89.5],notes:[['Release and recovery appear in stages.','能看到放手和撑起身体的几个阶段。'],['The catch is visible. The support is harder to trace.','能看出接住了人，手臂如何承重仍不清楚。']]}
    ]
  },
  interactive: {
    tab:['Interactive drama','互动剧'],title:['The Last Train','末班车'],
    names:[['Linear control sketch','线性对照设计'],['Playable scene','可玩版本']],
    source:['Editorial design scores · A is a one-path sketch · B is the homepage scene','编辑设计评分 · A 为单线对照示意，B 为首页可玩场景'],
    method:['1 = missing, 3 = readable with context, 5 = explicit in the playable design. Ratings concern the design. Completion, replay and paid conversion require audience events.','1 分缺失，3 分结合上下文可理解，5 分在玩法中明确可见。这些分数描述设计；实际完成率、重玩率与付费率需用上线事件衡量。'],
    initial:2,
    rows:[
      {axis:['Timing','介入时机'],ask:['Can the viewer intervene in time?','观众来得及介入吗？'],scores:[2,4],notes:[['Continue after departure.','车开走后才点继续。'],['The doorway holds while the viewer decides.','门口的画面停在决定之前。']]},
      {axis:['Intent','选项意图'],ask:['Can you predict what the button does?','按下之前，知道要做什么吗？'],scores:[2,5],notes:[['“Continue” names no dramatic action.','“继续”没说人物要做什么。'],['Board the train or stay with him.','“上车”和“留下”都有明确动作。']]},
      {axis:['Consequence','分支后果'],ask:['Do the two paths deliver different scenes?','两条路真的走进不同的戏吗？'],scores:[1,5],notes:[['One cut always plays.','每次都走向同一个离别镜头。'],['One ending is a goodbye; the other is an embrace.','一条路告别，另一条路留下相拥。']]},
      {axis:['Continuity','分支衔接'],ask:['Does the ending match what you chose?','结局和你刚才选的行动对得上吗？'],scores:[3,4],notes:[['A straight cut preserves the station setting.','单线剪辑延续了站台场景。'],['Both replies pick up the same doorway encounter.','两个结局都接住了车门前的拉扯。']]},
      {axis:['Feedback','操作反馈'],ask:['What happens when you select an option?','选完以后，画面有什么变化？'],scores:[2,4],notes:[['The scene advances either way.','按钮只推动播放。'],['Each selection starts its own filmed reply.','每个选择都触发对应的表演和对白。']]},
      {axis:['Replay value','重玩动机'],ask:['What remains to discover on replay?','再来一次，还有什么值得看？'],scores:[1,4],notes:[['A repeat shows the same departure.','重播仍是同一场离别。'],['Replay reveals the reply on the other path.','重选能听到另一条路上的回答。']]}
    ]
  }
};
