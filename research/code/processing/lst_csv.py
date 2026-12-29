from t2listing import*
import numpy as np


lst = t2listing('file.listing')
time, press = lst.history(('e','[[NAME OF BLOCKS]]','Pressure'))
press_bar = press/100000

#Save text to csv files
np.savetxt('file.csv', np.vstack((time, press_bar)).T, delimiter=',')
