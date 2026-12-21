---
tags: []
date_created: {{date:YYYY-MM-DD}} {{time:HH:mm}}
status: reference
MOC: []
source_type: course
title:
authors: []
year:
URL:
summary:
---
# Abstract / Intro
# Contents
```dataview
TABLE summary AS "Summary"
FROM "000 Zettelkasten"
WHERE (
    part_of = this.file.link
    OR contains(source, this.file.link)
)
AND source_type = "lectureNote"
SORT file.cday ASC
```
# Objectives / Purpose 

# Readings 

# Discussion / Conclusion 

# Reference
