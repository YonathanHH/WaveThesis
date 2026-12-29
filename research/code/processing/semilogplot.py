import numpy as np
import matplotlib.pyplot as plt

#Input the required parameters
press1 = np.loadtxt('file1.csv', delimiter=',')
press1_time = np.array(list(press1[:,0]))
press1_P = np.array(list(press1[:,1]))

plt.semilogx(press1_time, press1_P, color='red', label='[[proper_label]]')
plt.legend(loc='best')
plt.grid(True)
plt.title('pressure vs time of injection site')
plt.xlabel('Time[s]')
plt.ylabel('Pressure[bar]')
plt.show()
