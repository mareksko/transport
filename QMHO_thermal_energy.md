<header>
Transport in Materials — Quantum Statistical Mechanics
</header>

# Quantum mechanical oscillator: thermal energy

Consider a one-dimensional quantum mechanical harmonic oscillator with natural angular frequency $\omega_0$ in thermal equilibrium with a heat bath at temperature $T$.

## 1. Probability of occupying an energy state

The discrete energy eigenvalues of the quantum harmonic oscillator are given by

$$
E_n = \left(n + \frac{1}{2}\right)\hbar\omega_0, \qquad n = 0, 1, 2, \dots \tag{1}
$$

In thermal equilibrium at temperature $T$, the probability $p_n$ of finding the oscillator in energy state $n$ follows the Boltzmann distribution:

$$
p_n = {\exp\left(-\frac{E_n}{k_B T}\right)}{Z}^{-1} \tag{2}
$$

where $k_B$ is the Boltzmann constant and $Z$ is the canonical partition function:

$$
Z = \sum_{n=0}^{\infty} \exp\left(-\frac{E_n}{k_B T}\right) = \exp\left(-\frac{\hbar\omega_0}{2 k_B T}\right) \sum_{n=0}^{\infty} \exp\left(-\frac{n \hbar\omega_0}{k_B T}\right) \tag{3}
$$

## 2. Partition function and average total energy

Recognizing the geometric series 
$$\sum_{n=0}^{\infty} r^n = \frac{1}{1 - r}$$
with :
$$r = \exp\left(-\frac{\hbar\omega_0}{k_B T}\right) < 1$$

$$
Z = {\exp\left(-\frac{\hbar\omega_0}{2 k_B T}\right)}\left({1 - \exp\left(-\frac{\hbar\omega_0}{k_B T}\right)}\right)^{-1} \tag{4}
$$

The average total energy $\langle E_{\text{tot}} \rangle$ is obtained by summing $E_n p_n$ over all states:

$$
\langle E_{\text{tot}} \rangle = \sum_{n=0}^{\infty} E_n p_n = \frac{1}{Z} \sum_{n=0}^{\infty} \left(n + \frac{1}{2}\right)\hbar\omega_0 \exp\left[-\left(n + \frac{1}{2}\right)\frac{\hbar\omega_0}{k_B T}\right] \tag{5}
$$

<details>

<summary>Show algebraic steps for evaluating the sum</summary>

Let $x = \frac{\hbar\omega_0}{k_B T}$. Separating the zero-point energy term $\frac{1}{2}\hbar\omega_0$ gives

$$
\langle E_{\text{tot}} \rangle = \frac{1}{2}\hbar\omega_0 + \hbar\omega_0 \frac{\sum_{n=0}^{\infty} n e^{-nx}}{\sum_{n=0}^{\infty} e^{-nx}}
$$

Using the identity $\sum_{n=0}^{\infty} n e^{-nx} = -\frac{d}{dx}\left(\sum_{n=0}^{\infty} e^{-nx}\right) = -\frac{d}{dx}\left(\frac{1}{1 - e^{-x}}\right) = \frac{e^{-x}}{(1 - e^{-x})^2}$, we find

$$
\frac{\sum_{n=0}^{\infty} n e^{-nx}}{\sum_{n=0}^{\infty} e^{-nx}} = \frac{e^{-x}}{(1 - e^{-x})^2} \cdot (1 - e^{-x}) = \frac{e^{-x}}{1 - e^{-x}} = \frac{1}{e^x - 1}
$$


</details>

Substituting back $x = \frac{\hbar\omega_0}{k_B T}$ yields the average total energy:

$$
\langle E_{\text{tot}} \rangle = \frac{1}{2}\hbar\omega_0 + \frac{\hbar\omega_0}{\exp\left(\frac{\hbar\omega_0}{k_B T}\right) - 1} \tag{6}
$$

## 3. Average thermal energy

Subtracting the temperature-independent zero-point energy $E_0 = \frac{1}{2}\hbar\omega_0$ gives the average thermal energy $\langle E \rangle$:

<div class="result">


$$
\langle E \rangle = \langle E_{\text{tot}} \rangle - \frac{1}{2}\hbar\omega_0 = {\hbar\omega_0}\left({\exp\left(\frac{\hbar\omega_0}{k_B T}\right) - 1}\right)^{-1} \tag{7}
$$


</div>

## 4. Physical interpretation

The thermal energy depends on the relative magnitudes of $k_B T$ and $\hbar\omega_0$.

**(i) High temperature:** $k_B T \gg \hbar\omega_0$

Using the first-order Taylor expansion $\exp(x) \approx 1 + x$ for small $x = \hbar\omega_0 / k_B T$:

$$
\langle E \rangle = {\hbar\omega_0}\left({\exp\left(\frac{\hbar\omega_0}{k_B T}\right) - 1}\right)^{-1} \approx {\hbar\omega_0}\left({1 + \frac{\hbar\omega_0}{k_B T} - 1}\right)^{-1)} = k_B T \tag{8}
$$

At high temperatures, the average thermal energy approaches the classical result $k_B T$, in agreement with the equipartition theorem.

**(ii) Low temperature:** $k_B T \ll \hbar\omega_0$

In this regime, $\exp(\hbar\omega_0 / k_B T) \gg 1$, so the ground state dominates and the average thermal energy decays exponentially:

$$
\langle E \rangle \approx \hbar\omega_0 \exp\left(-\frac{\hbar\omega_0}{k_B T}\right) \tag{9}
$$

<footer>
Transport in Materials • Course Notes
</footer>
