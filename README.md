# Do You Live in a Bubble?

[![Take the Quiz](https://img.shields.io/badge/Take-Live_Quiz-blue?style=for-the-badge)](https://financeprofessormckee.github.io/Bubble-App/)

**Do You Live in a Bubble?** is a short interactive quiz designed as a teaching and discussion tool for thinking about social distance, household experience, and the limits of using one’s own background as a guide to the “typical” household.

The quiz asks 38 quick questions and returns two scores on a common 0–100 scale. Higher scores indicate a “thinner bubble,” meaning more contact with mainstream American experiences as represented by the quiz.

This tool is especially useful in courses that discuss household finance, inequality, consumer behavior, economic decision-making, and the representativeness of personal experience.

## About the Quiz

Many economic and financial decisions are shaped by lived experience: where people grew up, who they know, what kinds of jobs and households they have observed, what information sources they consume, and how close their social networks are to different parts of the income and class distribution.

This quiz is designed to make those differences visible in a low-stakes way.

Students answer a series of questions about their background, social networks, geography, consumption, media exposure, and everyday experience. At the end, they receive two scores:

* **Updated Bubble Score**
* **Refined Bubble Score**

The point of the exercise is not to classify students or make a definitive claim about social class. Rather, it is to prompt discussion about how personal experience can shape economic intuition.

## Background and Motivation

This project is a modernized reworking of Charles Murray’s 2012 “bubble” or cultural-distance quiz. The original quiz was designed to ask whether respondents were socially distant from mainstream American life.

This version updates the exercise for contemporary students and classroom use. Some older markers have been replaced with more current equivalents, and the scoring system has been expanded to distinguish between different dimensions of social and economic experience.

Importantly, this quiz should be treated as a **pedagogical discussion prompt**, not as a validated empirical measure of class, culture, or financial sophistication.

## Scores

### Score 1: Updated Bubble Score

The **Updated Bubble Score** is a faithful modernization of Murray’s original 25-item quiz. It preserves the basic structure of the original exercise while replacing dated references with contemporary equivalents.

The goal is comparability: the score uses the same 0–100 scale and the same general interpretation as the original quiz.

### Score 2: Refined Bubble Score

The **Refined Bubble Score** is a rebuilt measure that separates several dimensions that the original quiz tended to combine. These include:

* Roots and family background
* Current economic footing
* Place and geography
* Information and media exposure
* Social networks and peer groups

This second score is intended to provide a richer classroom discussion of what “being in a bubble” might mean.

## Interpretation

Both scores use the same basic scale:

* **0** = a thicker bubble, or less contact with mainstream American experiences as defined by the quiz
* **100** = a thinner bubble, or more contact with mainstream American experiences as defined by the quiz

The two scores are reported in the same direction and on the same 0–100 scale. Higher scores indicate more exposure to the kinds of experiences captured by the quiz.

These scores should not be interpreted as rankings of merit, intelligence, virtue, or financial ability. They are best understood as conversation starters about social distance and economic perspective.

## Educational Value

This activity is useful for courses in finance, economics, household finance, behavioral economics, sociology, and public policy. It can help students think more carefully about:

* Heterogeneity in household experiences
* Why financial decisions differ across households
* The role of social networks in shaping economic information
* The limits of extrapolating from one’s own experience
* Representativeness and selection bias
* Economic inequality and social distance
* How lived experience influences perceptions of risk, work, debt, savings, and consumption

For household finance in particular, the quiz can be used to motivate the idea that households do not all face the same constraints, information sets, expectations, or informal insurance networks.

## Privacy

Quiz results are calculated locally in the browser. Results are not stored or transmitted.

This tool is designed for anonymous self-reflection and classroom discussion.

## Limitations

This quiz is not a scientific diagnostic instrument. It is not intended to measure social class, economic hardship, cultural value, financial sophistication, or personal merit.

Like any short quiz, it simplifies complex social and economic experiences. Instructors should present the results as a starting point for discussion rather than as a definitive measure.

## Running the tests

The scoring model has Node tests that read the scoring code straight from `index.html`. With Node.js installed, run:

```
node tests/model-tests.cjs
```

No packages need to be installed.

## Credits
This project is a modernized and adapted version of a social-distance quiz originally inspired by Charles Murray’s 2012 cultural-distance exercise.

The current version was forked and modified by [Eric McKee](https://github.com/financeprofessormckee) for classroom use in economics and finance courses.

Original webtool concept and implementation by [Jay Fowler](https://outsidethebasin.substack.com), used and adapted with permission.

## License and Citation

The source code for this web application is licensed under the MIT License, unless otherwise noted.

If you use or adapt this quiz for your own courses, please cite this repository.

Suggested Citation:

> McKee, Eric. 2026. *Do You Live in a Bubble? A Social Distance Quiz for Teaching Household Finance and Economic Experience.* GitHub repository, 2026.  
https://github.com/financeprofessormckee/Bubble-App

---

*Created by [Eric McKee](https://github.com/financeprofessormckee).*
