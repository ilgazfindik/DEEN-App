
(() => {
  window.DEEN_SECTION3_EDITORIAL_VERSION='6.1.0';
  window.DEEN_SECTION3_EDITORIAL_AUDIT=() => {
    const q=QUESTIONS.filter(x=>/^U(?:11|12|13|14|15)-/.test(x.stage_id));
    return {
      questions:q.length,
      uniqueIds:new Set(q.map(x=>x.id)).size,
      uniqueText:new Set(q.map(x=>x.question_tr)).size,
      conceptMapped:q.filter(x=>x.source_claim_key&&x.source_urls?.length).length,
      sensitive:q.filter(x=>x.madhhab_scope==='madhhab_sensitive_no_grading').length,
      metaOnly:q.filter(x=>x.grading_policy==='meta_difference_fact_only').length,
      releaseReady:q.filter(x=>x.religious_release_ready===true).length
    };
  };
})();
