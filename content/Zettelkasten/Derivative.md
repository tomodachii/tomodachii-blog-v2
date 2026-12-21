---
tags:
  - calculus
date_created: 2026-02-09 15:44
status: concept
aliases:
  - Differentiation
  - Differentiable
---

# Definition
Given any function $f(x)$, the derivative $f'(x)$ is the new function whose value at a point $x_0$ is defined by [@simmonsCalculusAnalyticGeometry1996]
$$
f'(x_0) = \lim_{\Delta x \to 0} \frac{f(x_0 + \Delta x) - f(x_0)}{\Delta x}
$$
# Intuition
$0$: Oh? You're approaching me? 
$dt$: I can't beat the shit out of you without getting closer
```easy-tikz
show x from a + x_0 - 4 to -a + x_0 + 4 and y from a + (2*x_0 + x_0^2) - 4 to -a + (2*x_0 + x_0^2) + 4
size 10 x 8
axes in the middle
set displayWidth = 480
set displayAlign = "center"
title $y = x^2 + 2x; \quad x_0 = {x_0}$

slider a from 0 to 3.999, starting at 0.375, in steps of 0.005
slider x_0 from -4 to 2, starting at -1
slider h from 0 to 4, starting at 1.49, in steps of 0.01

plot f(x) = 2*x + x^2 in blue, very thick
plot tangent(x) = (2*x_0 + 2) x - (x_0)^2 in red, thick, with a legend
plot secant(x) = (2*x_0 + 2 + h) x - (x_0)^2 - h*x_0 in green, dashed, with a legend
mark where f and tangent cross, labelled "P"
mark (x_0 + h, 2*(x_0 + h) + (x_0 + h)^2) in green, labelled "Q", ref1="f", ref2="secant"
```
## The slope of the tangent line
The basic problem of differential calculus is the *problem of tangents*: Calculate the slope of the tangent line to the graph at a given point $P$.

The slope of the secant line $PQ$ is the difference quotient:
$$
m_{sec} = \text{slope of } PQ = \frac{y_1 - y_0}{x_1 - x_0}
$$
As $x_1 \to x_0$, the variable point $Q \to$ the fixed point $P$. As this happens, the secant line $\to$ the tangent line at $P$ at its limit position.
$$
m = \lim_{Q \to P} m_{sec} = \lim_{x_1 \to x_0} \frac{y_1 - y_0}{x_1 - x_0}
$$
$x_1 \to x_0$ but never approach $x_0$, the way to calculate this $\lim$ is to plug in the equation of the curve (the parabola in this case)
$$
m = \lim_{x_1 \to x_0} \frac{y_1 - y_0}{x_1 - x_0} = \lim_{x_1 \to x_0} \frac{x_1^2 - x_0^2}{x_1 - x_0} = \lim_{x_1 \to x_0} x_1 + x_0 = 2x_0
$$
Thus, $m = 2 x_0$ is the slope of the tangent line to the curve $y = x^2$ at the point $(x_0, y_0)$.
### The delta notation
$$
\Delta x = x_1 - x_0
$$

The difference quotient:
$$
\frac{f(x + \Delta x) - f(x)}{\Delta x}
$$
The slope of the tangent to the curve at the point $P$:
$$
m = \lim_{\Delta x \to 0} m_{sec} = \lim_{\Delta x \to 0} \frac{f(x_0 + \Delta x) - f(x_0)}{\Delta x}
$$
The value of this limit is usually denoted by $f'(x_0)$ in order to emphasize its dependence on both the point $x_0$ and the function $f(x)$:
$$
f'(x_0) = \lim_{\Delta x \to 0} \frac{f(x_0 + \Delta x) - f(x_0)}{\Delta x}
$$
## Rate of change
>[!tip] Think of Derivative as a best constant approximation around a point, i.e. approximation for rate of change
>Even though change in an instant makes no sense, letting $dt \to 0$ is a sneaky backdoor way to talk reasonably about the rate of change at a single point in time. 
# Notation for differentiation
# Examples
**Example 1:** Derivative of a polynomial
$$
f(x) = x^n \Rightarrow f'(x) = n x^{n - 1}
$$
**Example 2:** Derivative of
$$
f(x) = \frac{1}{x}
$$



# Related Concepts


---
# References
