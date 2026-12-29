0E-01,-5.00E-01
import numpy as np
from scipy.special import expi
import matplotlib.pyplot as plt
import pandas as pd

#Input the required parameters
p0 = 3.47e+06 #Initial pressure in pa
h = 0.25 #thickness of aquifer in m
k = 5e-13 #Permeability in m-3
v = 1.e-6 #Fluid Viscosity
r = 1.12 #radius of the aquifer in m
porosity = 0.25
density = 1000
Crock = 1.e-10
Cfluid = 4.52e-10
compressability = Crock + Cfluid
D = (k/v)/(porosity*density*compressability) #Diffusivity in m2/s

#time of transient in seconds
data = pd.read_csv('Flowrate.csv')
t = data['time'].values
qm = data['flowrate'].values
z = (r**2 / (4 * D * t))
#Pressure Calculations
p = p0 + (qm / (4 * np.pi * h * k / v)) * expi(z)
pbar = p/1e5

#Scipt to Compare it with the numerical model solutions
press1 = np.loadtxt('04Radial.csv', delimiter=',')
press1_time = np.array(list(press1[:,0]))
press1_P = np.array(list(press1[:,1]))

#Plot the graph!
plt.figure(figsize=(10, 5))
plt.xlabel('Time[bar]')
plt.ylabel('Pressure[bar]')
plt.title('Pressure vs Time')
plt.semilogx(press1_time, press1_P, color='red', label='Numerical')
plt.semilogx(t, pbar, color='blue', label='Analytical')
plt.grid(True)
plt.legend(loc='lower right')
plt.show()
